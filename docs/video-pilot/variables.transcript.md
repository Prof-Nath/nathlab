# Variables: follow the name, then the value

Narration and visual-description script, not a transcript of a completed recording.

## A reason to keep two values

Visual description: Show a fictional stationery shelf with four items, then a plain editor. Label this as an additional example.

Suppose you are keeping track of four items on a shelf. You need the current count and the count before another item arrives. Naming values makes this small record easier to follow. By the end of this lesson, you should predict two output lines and explain why changing one name does not make another name follow it. We will use fictional numbers, and then return to the actual checked task.

## Evaluate and bind

Visual description: Highlight counter = 4, then show the conceptual name-binding diagram.

Write counter equals four. Python evaluates the right side of this assignment, then makes the name on the left refer to the result. Here, the equals sign is assignment, not an equality comparison. Imagine a label pointing to a value. That is a useful explanation of this program, rather than a map of physical memory. Descriptive names help another person understand what your program is tracking.

## Keep the earlier reference

Visual description: Add original = counter and show both names pointing to 4. Hold for a prediction.

Next, write original equals counter. At this moment counter refers to four, so original is bound to that integer too. We have not told original to monitor future assignments. Pause and predict what happens when we increase counter. Will both names change, or only one? Commit to your prediction before running the program. A mistaken prediction is useful when you can explain which step you misunderstood.

## Rebind one name

Visual description: Highlight 4 + 1 before moving only the counter reference to 5.

Now write counter equals counter plus one. Read the right side first: the current counter value is four, and the addition produces five. The assignment then rebinds counter to that result. Original still refers to four. Python did not go back and rewrite the earlier assignment. The order of these statements explains the outcome. The diagram is showing name bindings, not permanent boxes that automatically stay synchronized.

## Run and compare

Visual description: Execute the manifest fixture. Keep source and output labelled separately; show 4, then 5.

Print original and then print counter. Run the complete example. You should see four on the first line and five on the second. Compare this with your prediction. The editor contains instructions; output is the result of one execution. If you change the source without running again, the existing output does not update itself. Distinguish a source edit from the later action that actually runs it.

## Try a controlled variation

Visual description: Change the initial count to 7. Ask for a prediction, then run to show 7 and 8.

Change only the initial four to seven, leaving the other instructions in the same order. Predict again before running. Original keeps seven; counter becomes eight. If your output differs, check where you assigned original, and whether you ran the updated file. Changing one thing at a time makes a bug easier to explain. Avoid fixing several lines at once before you know which one caused the mismatch.

## Use the actual brief

Visual description: Open the real Practice step. Point to starting_count, the stated increase and test cases without pasting a full solution.

The checked exercise supplies its own starting count and specifies a different increase. Do not hard-code four, five, seven or eight from this demonstration. Read the brief and preserve the supplied input while updating the separate counter. Use Run to investigate your code, then Check drill for all listed cases. A successful run for one input is not the same as a passed task contract.

## Explain before moving on

Visual description: Show three exit questions, then the existing next lesson about types. Hold for reflection.

Explain which expression was evaluated, which name was rebound, and which earlier reference stayed unchanged. Complete both the written reasoning and the coding drill; they are separate requirements. Next, you will connect values to their data types and supported operations. Later, lists introduce shared mutable objects. Changing a shared list is a different action from rebinding one name, so keep this distinction as you continue.
