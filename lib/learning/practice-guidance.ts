import type { CodingDrill } from './curriculum';
const hints:Record<string,string[]>={
 'python-functions-6-return-v1':['Use the function name and parameters in this task, calculating from arguments rather than fixed example values.','The caller needs a number back. Check whether the helper returns a calculation rather than only printing it.','Display the returned result using the supplied amount and fee; keep display separate from calculation.'],
 'python-sequences-4-lists-v1':['Assignment shares the list. Create a separate outer list before adding the requested item.','Inspect the original tasks after your change; its original contents must remain unchanged.','The checked task requests comma-separated text, not the lengths from the teaching demonstration.'],
 'python-errors-9-exceptions-v1':['Keep integer conversion inside a narrow try block and handle its expected conversion exception.','Compare the message and arithmetic with this task’s exact brief, not the additional worked example.','Test valid, invalid and negative supplied inputs; do not hide unrelated programming errors as ordinary invalid input.'],
};
export function practiceHints(drill:CodingDrill){return hints[drill.id]??drill.hints;}
