import contextlib
import io
import json
from pathlib import Path
import builtins

content = json.loads(Path("app/learn/enrichment.json").read_text())
count = 0
for lesson in content:
    for example in lesson["examples"] + ([lesson["guided"]] if lesson["guided"].get("executable", True) else []):
        code = example.get("code", example.get("solution"))
        inputs = iter(example.get("inputs", []))
        old_input = builtins.input
        def fake_input(prompt=""):
            print(prompt, end="")
            return next(inputs)
        stream = io.StringIO()
        try:
            builtins.input = fake_input
            with contextlib.redirect_stdout(stream):
                exec(compile(code, "<lesson>", "exec"), {})
        finally:
            builtins.input = old_input
        actual = stream.getvalue().strip()
        assert actual == example["output"].strip(), (example, actual)
        count += 1
    for check in lesson["checks"]:
        if "code" not in check:
            continue
        stream = io.StringIO()
        namespace = {}
        try:
            with contextlib.redirect_stdout(stream):
                exec(compile(check["code"], "<check>", "exec"), namespace)
            actual = stream.getvalue().strip()
        except (ValueError, NameError) as exc:
            actual = type(exc).__name__
        if not actual and "asset_code" in check["code"]:
            actual = type(namespace["asset_code"]).__name__
        assert actual == check["answer"], (check, actual)
        count += 1
print(f"Validated {count} executable examples, guided solutions and reasoning answers.")
