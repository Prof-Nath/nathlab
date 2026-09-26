"""Module 1 browser drill runner. Limited language features, not a certification grader."""
import ast
import builtins
import json
import traceback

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
        forbidden = (ast.Import, ast.ImportFrom, ast.Attribute, ast.ClassDef,
                     ast.With, ast.AsyncWith, ast.AsyncFunctionDef, ast.Await)
        for node in ast.walk(tree):
            if isinstance(node, forbidden):
                raise ValueError("This Module 1 editor supports core Python only: imports, attributes and classes are not enabled.")
            if isinstance(node, ast.Name) and node.id.startswith("_"):
                raise ValueError("Names beginning with an underscore are reserved in this editor.")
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
                 "ValueError", "TypeError", "Exception", "ZeroDivisionError")
        permitted = {name: getattr(builtins, name) for name in names}
        permitted.update(print=drill_print, input=drill_input)
        namespace = {"__builtins__": permitted, **case.get("setup", {})}
        error = None
        issues = []
        try:
            exec(compiled, namespace)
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
