"""Beginner Python drill runner. Limited language features, not a certification grader."""
import ast
import builtins
import json
import traceback
import copy

class DrillLimitError(Exception):
    pass

def run_drill(payload):
    code = payload["code"]
    if len(code) > 16000:
        return {"error": "Keep this drill below 16,000 characters.", "results": []}
    try:
        tree = ast.parse(code, filename="drill.py")
        # Limit this beginner workspace to taught syntax. No imports, file access,
        # JS bridge, dynamic execution or introspection are exposed to learner code.
        forbidden = (ast.Import, ast.ImportFrom, ast.ClassDef,
                     ast.With, ast.AsyncWith, ast.AsyncFunctionDef, ast.Await)
        allowed_methods = {"strip", "lstrip", "rstrip", "lower", "upper", "casefold",
                           "split", "splitlines", "join", "replace", "startswith", "endswith",
                           "isdigit", "isalpha", "isalnum", "append", "extend", "insert",
                           "pop", "remove", "sort", "reverse", "count", "index", "copy",
                           "get", "keys", "values", "items", "update", "add", "discard",
                           "union", "intersection", "difference"}
        method_calls = {id(node.func) for node in ast.walk(tree)
                        if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute)}
        for node in ast.walk(tree):
            if isinstance(node, forbidden):
                raise ValueError("This practice editor supports core Python only: imports, file access and classes are not enabled. Run those lesson examples locally.")
            if isinstance(node, ast.Attribute) and (node.attr not in allowed_methods or id(node) not in method_calls):
                raise ValueError("This attribute is not enabled. Only supported text and collection method calls are available.")
            if isinstance(node, ast.Name) and node.id.startswith("_"):
                raise ValueError("Names beginning with an underscore are reserved in this editor.")
        rules = payload.get("rules") or {}
        if rules.get("requireLoop") and not any(isinstance(n, (ast.For, ast.While)) for n in ast.walk(tree)):
            raise ValueError("Use a for or while loop to count the characters.")
        for node in ast.walk(tree):
            if isinstance(node, ast.Name) and node.id in rules.get("forbiddenNames", []):
                raise ValueError(f"{node.id} is not allowed for this challenge. Write the counting logic yourself.")
            if isinstance(node, ast.Attribute) and node.attr in rules.get("forbiddenMethods", []):
                raise ValueError(f"{node.attr}() is not allowed for this challenge. Use your counting loop.")
        compiled = compile(tree, "drill.py", "exec")
    except (SyntaxError, ValueError) as exc:
        line = getattr(exc, "lineno", None)
        return {"error": f"{type(exc).__name__}" + (f" on line {line}" if line else "") + f": {exc}", "results": []}
    results = []
    for case in payload["cases"]:
        output = []
        size = 0
        input_index = 0
        inputs = case.get("inputs", [])
        def drill_print(*values, sep=" ", end="\n"):
            nonlocal size
            text = sep.join(str(v) for v in values) + end
            size += len(text)
            if size > 8000:
                raise DrillLimitError("Output exceeded 8,000 characters. Check for repeated printing.")
            output.append(text)
        def drill_input(prompt=""):
            nonlocal input_index
            if input_index >= len(inputs):
                raise EOFError("No input remains. Add one line for each input() call.")
            value = inputs[input_index]
            input_index += 1
            return value
        names = ("int", "float", "str", "bool", "type", "len", "abs", "round",
                 "min", "max", "sum", "range", "enumerate", "list", "tuple",
                 "dict", "set", "zip", "sorted", "all", "any",
                 "iter", "next", "isinstance", "StopIteration", "IndexError", "KeyError",
                 "ValueError", "TypeError", "Exception", "ZeroDivisionError")
        permitted = {name: getattr(builtins, name) for name in names}
        permitted.update(print=drill_print, input=drill_input)
        namespace = {"__builtins__": permitted, **copy.deepcopy(case.get("setup", {}))}
        error = None
        issues = []
        try:
            exec(compiled, namespace)
            function_check = case.get("functionCheck")
            if function_check:
                function = namespace.get(function_check["name"])
                if not callable(function):
                    raise ValueError("Define " + function_check["name"] + " as a function.")
                value = function(*copy.deepcopy(function_check["args"]))
                if type(value) is not bool:
                    issues.append("Return a Boolean True or False; printing it is not enough.")
                if output:
                    issues.append("Return the answer without printing. The checks call your function for you.")
                output = [str(value)]
        except BaseException as exc:
            frames = traceback.extract_tb(exc.__traceback__)
            line = next((f.lineno for f in reversed(frames) if f.filename == "drill.py"), None)
            error = type(exc).__name__ + (f" on line {line}" if line else "") + ": " + str(exc)
        actual = "".join(output).replace("\r", "").rstrip("\n")
        if payload["mode"] == "check" and not error:
            if actual != case["expected"]:
                issues.append("Output differs. Check values, capital letters and line breaks.")
            for name, rule in case.get("variables", {}).items():
                if name not in namespace:
                    issues.append(f"Create the variable {name}.")
                elif type(namespace[name]).__name__ != rule["type"] or namespace[name] != rule["value"]:
                    issues.append(f"{name} must be {rule['value']!r} with type {rule['type']}.")
            for name, value in case.get("setup", {}).items():
                if namespace.get(name) != value or type(namespace.get(name)) is not type(value):
                    issues.append(f"Keep the supplied {name} unchanged.")
        results.append({"label": case["label"], "actual": actual,
                        "expected": case.get("expected", ""), "error": error,
                        "issues": issues, "passed": not error and not issues})
    return {"results": results, "error": None}
