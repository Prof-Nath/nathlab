/** Bounded local reading prompts, not execution, diagnosis or generated solutions. */
export function pythonErrorGuidance(feedback:string):string[] {
 const hints:string[]=[];
 if(/IndentationError|TabError/.test(feedback))hints.push('Compare the block indentation with the preceding if, loop or def. Use consistent spaces; change one block and rerun.');
 else if(/SyntaxError/.test(feedback))hints.push('Read the reported line and the line before it. Check matching quotes/brackets and a required colon before changing the algorithm.');
 if(/NameError/.test(feedback))hints.push('Compare the reported name with its assignment or parameter, including spelling, capitalization and scope. Do not hide a misspelled variable with a broad except.');
 if(/TypeError/.test(feedback))hints.push(/NoneType/.test(feedback)?'Trace where None entered the calculation. Check whether the called function returns a value instead of only printing it.':'Write down each operand’s type. Input text needs deliberate conversion; a string is not a callable function.');
 if(/ValueError/.test(feedback))hints.push('Inspect the actual value being converted. Handle the expected invalid-input case narrowly, then test a valid value and a boundary value.');
 if(/KeyError/.test(feedback))hints.push('Compare the missing key with the record contract. Decide whether the field is required or optional before choosing a default.');
 if(/IndexError/.test(feedback))hints.push('Check the sequence length and the requested index. Include an empty input and the last valid position in your next test.');
 return hints.slice(0,3);
}
