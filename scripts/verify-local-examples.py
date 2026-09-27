"""Run trusted, authored local examples in fresh disposable directories."""
import json
import subprocess
import tempfile
from pathlib import Path
root = Path(__file__).resolve().parents[1]
modules = json.loads((root / 'lib/learning/extended-modules.json').read_text())
checked = 0
for module in modules:
    for lesson in module['lessons']:
        content = lesson['content']
        examples = content['examples'] + [{'code': content['guided']['solution'], 'output': content['guided']['output']}]
        for example in examples:
            with tempfile.TemporaryDirectory() as directory:
                result = subprocess.run(['python', '-c', example['code']], cwd=directory, text=True, capture_output=True, timeout=10)
                assert result.returncode == 0, (lesson['id'], result.stderr)
                assert result.stdout.rstrip('\n') == example['output'].rstrip('\n'), (lesson['id'], result.stdout, example['output'])
                checked += 1
print(f'{checked} local worked examples and guided solutions passed in disposable directories.')
