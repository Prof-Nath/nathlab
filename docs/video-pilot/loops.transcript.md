# While loops: condition, work, update, repeat

Narration and visual-description script, not a transcript of a completed recording.

## A stopping rule

Visual description: Show two fictional boxes and a short objective. Keep the diagram static and readable.

A while loop repeats work while its condition remains true. Imagine two boxes waiting to be inspected. We need a rule for entering the work and an update that eventually ends it. We will predict the output, trace the state, and test what happens when there are no boxes. We will also identify a missing update without deliberately running an unbounded loop in the recording.

## Read the control flow

Visual description: Show python-while and point to true, false, work and loop-back relationships.

Begin at initialization. Remaining starts at two. The condition asks whether remaining is greater than zero. If true, Python enters the body, does its work and updates the state. Control then returns to the condition. If false, the body is skipped and execution continues after the loop. Follow the arrows rather than guessing from the shape or color of a box. They represent the program’s control flow.

## First turn

Visual description: Highlight the first trace row: 2, true, output 2, next state 1. Show indentation.

On the first turn, two is positive, so the condition is true. The program prints two and subtracts one. Remaining becomes one. Notice that the subtraction is inside the indented body. It happens on each turn. The order matters: printing before the update displays the old value for that turn. Record the condition, output and updated state in separate columns instead of compressing them into one guess.

## Second turn and exit

Visual description: Add trace rows for 1 and 0. Highlight Done outside the loop.

The next check uses one, not the original two. One is positive, so print one and subtract one again. Remaining becomes zero. Now the condition is false, so the body does not print zero. Done prints once after the loop. Predict the complete output: two, one, and Done. The indentation explains which statements repeat and which statement runs after the repeated work has finished.

## Execute and investigate

Visual description: Run the positive fixture, showing source and exact output together.

Run the example and compare it with your trace. If you see an extra zero, check whether the subtraction moved above printing. If Done appears every turn, check whether it was indented into the body. State the exact mismatch before editing. Change one relevant instruction, then run again. The goal is not to make a display look right by chance; it is to understand why the program produces each line.

## Zero is a useful boundary

Visual description: Run the zero fixture, showing a false first condition and one Done output.

Start remaining at zero. The first condition is already false, so the body never runs. Done still prints once. Keep this result in your test table. It checks the idea that a while condition is tested before entering the body. A typical positive input alone cannot establish this behavior. Use a boundary case deliberately, and explain what it tells you about the order of execution.

## Missing update

Visual description: Cross out the decrement in a static example and show the repeated state. Point to Stop; do not execute an endless loop.

Remove the subtraction in your mental trace while remaining starts at two. The value never changes, so the condition stays true. The loop would keep printing two until interrupted. We can establish that from the trace without running forever. If browser practice becomes stuck, use Stop. Then inspect whether an update runs inside the body and whether it actually moves the state toward a false condition or a deliberate exit.

## Apply and continue

Visual description: Show supplied start and the exact checked brief, then running-total next-step guidance.

Now use the exercise’s supplied start. Keep start unchanged, update remaining, and follow the exact printed-output requirement. Do not hard-code the two from this demonstration. Complete the separate reasoning checks as well as the coding drill. Explain the condition, body, update and exit in your own words. Next, running totals introduce another state value, but the same careful trace remains useful for understanding and debugging repeated work.
