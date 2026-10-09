import type { CodingDrill } from "./curriculum";

const cases = (name: string, examples: [string, unknown[], boolean][]) =>
  examples.map(([label, args, expected]) => ({
    label, setup: {}, inputs: [], expected: String(expected ? "True" : "False"),
    functionCheck: { name, args, expected },
  }));

export const arena: {id:string; after:number; title:string; concepts:string[]; reviewRequired?:boolean; drill:CodingDrill}[] = [
  {
    id:"arena-python-3",after:3,title:"Normalize a username",
    concepts:["Strings and loops", "Conditionals", "Boundary cases"],
    drill:{id:"arena-python-3-v1",title:"A valid username",brief:"Write valid_username(name). Strip leading and trailing spaces. A valid username then contains 3–12 characters, starts with a letter (A–Z or a–z), and contains only ASCII letters, digits or underscore. Return a Boolean. Do not use regular expressions; use a loop to inspect characters. Do not change internal spaces or accept an empty string.",starter:"def valid_username(name):\n    # Strip outer spaces, validate the length and inspect each character.\n    pass\n",hints:["Try stripping once and storing the cleaned value.","The first character and the length need separate checks.","A loop can reject any character outside the allowed groups."],rules:{requireLoop:true,forbiddenNames:["re"]},cases:cases("valid_username",[
      ["Ordinary name",["dev_7"],true],["Outer spaces",["  Ada9  "],true],["Too short",["ab"],false],["Too long",["abcdefghijklm"],false],["Starts with digit",["7ada"],false],["Internal space",["Ada Lovelace"],false],["Punctuation",["ada!"],false],["Empty after strip",["  "],false],["Unicode not ASCII",["éclair"],false],
    ])},
  },
  {
    id:"arena-python-5",after:5,title:"Compare inventory counts",
    concepts:["Dictionaries", "Iteration", "Duplicate aggregation"],
    drill:{id:"arena-python-5-v1",title:"Do the totals reconcile?",brief:"Write inventory_matches(deliveries, stock). deliveries is a list of (item, quantity) pairs; repeated items must be summed. stock is a dictionary mapping item to expected total. Return True only if the item sets and quantities match exactly. Empty deliveries and empty stock match. Do not mutate either input. Use a loop and dictionary accumulation rather than Counter.",starter:"def inventory_matches(deliveries, stock):\n    # Build totals without modifying the supplied values.\n    pass\n",hints:["Start with an empty totals dictionary.","Repeated keys must add to the earlier quantity.","Compare the completed dictionary with stock, including extra and missing keys."],rules:{requireLoop:true,forbiddenNames:["Counter"]},cases:cases("inventory_matches",[
      ["Empty",[[],{}],true],["One item",[[["pen",2]],{"pen":2}],true],["Repeat item",[[["pen",2],["pen",3]],{"pen":5}],true],["Wrong total",[[["pen",2],["pen",3]],{"pen":3}],false],["Extra stock",[[["pen",2]],{"pen":2,"book":1}],false],["Missing stock",[[["pen",2],["book",1]],{"pen":2}],false],["Separate items",[[["pen",2],["book",1]],{"book":1,"pen":2}],true],["Empty mismatch",[[],{"pen":0}],false],
    ])},
  },
  {
    id:"arena-python-7",after:7,title:"Find a budget breach",
    concepts:["Functions", "Lists and dictionaries", "Running totals"],
    drill:{id:"arena-python-7-v1",title:"Did spending ever exceed the budget?",brief:"Write exceeded_budget(budget, expenses). expenses is a list of whole-number amounts in chronological order. Return True if the running total becomes greater than budget at any point; equality is allowed. An empty list never exceeds. Refunds are represented by negative amounts, so comparing only the final total is insufficient. Return a Boolean and keep the inputs unchanged.",starter:"def exceeded_budget(budget, expenses):\n    # Update a running total after each expense.\n    pass\n",hints:["Start total at zero.","Check immediately after adding each item, including before any later refund.","Greater than and greater than or equal to give different results at the boundary."],rules:{requireLoop:true},cases:cases("exceeded_budget",[
      ["No expenses",[100,[]],false],["Below budget",[100,[20,30]],false],["Exactly budget",[100,[20,80]],false],["Single overspend",[100,[101]],true],["Cross then refund",[100,[70,40,-50]],true],["Refund before spend",[100,[-10,110]],false],["Zero budget equal",[0,[0]],false],["Zero budget crossed",[0,[1]],true],["Later crossing",[100,[20,30,51]],true],
    ])},
  },
  {
    id:"arena-python-10",after:10,title:"Triage repeated events",
    concepts:["Deduplication", "Parsing structured records", "Evidence limits"],
    drill:{id:"arena-python-10-v1",title:"Does an account reach the alert threshold?",brief:"Write alert_threshold(events, account, minimum). events is a list of dictionaries containing id, account and outcome. Count unique event IDs for the named account with outcome exactly 'fail'; duplicate IDs count once. Return True if the count is at least minimum. Treat empty events as zero. Do not mutate the records. This is a count of observations, not proof of an attack.",starter:"def alert_threshold(events, account, minimum):\n    # Track IDs already counted and increment only matching failures.\n    pass\n",hints:["Use a set to remember event IDs.","Only matching accounts and the exact outcome 'fail' qualify.","Check the boundary where the count equals minimum."],rules:{requireLoop:true},cases:cases("alert_threshold",[
      ["No events",[[],"ada",1],false],["One failure meets one",[[{id:"a",account:"ada",outcome:"fail"}],"ada",1],true],["Duplicate ID",[[{id:"a",account:"ada",outcome:"fail"},{id:"a",account:"ada",outcome:"fail"}],"ada",2],false],["Two unique",[[{id:"a",account:"ada",outcome:"fail"},{id:"b",account:"ada",outcome:"fail"}],"ada",2],true],["Other account",[[{id:"a",account:"ben",outcome:"fail"}],"ada",1],false],["Success ignored",[[{id:"a",account:"ada",outcome:"success"}],"ada",1],false],["Exact outcome",[[{id:"a",account:"ada",outcome:"FAIL"}],"ada",1],false],["Zero threshold",[[],"ada",0],true],
    ])},
  },
  {
    id:"arena-python-anagram",after:4,title:"Compare character counts",reviewRequired:true,
    concepts:["Strings", "Loops", "Dictionaries", "Frequency counting"],
    drill:{id:"arena-python-anagram-v1",title:"Case-sensitive anagrams",brief:"Write is_anagram(s, t). Return True when both strings contain exactly the same characters with the same counts. Order may differ. Treat uppercase and lowercase differently and count spaces as characters. Empty strings match each other. Use a loop to count characters; do not use sorted or Counter. These are public practice examples; final evidence requires owner review.",starter:"def is_anagram(s, t):\n    # Count each character without sorting.\n    pass\n",hints:["Check that the lengths can match.","Use a dictionary to count occurrences, including repeats.","Compare both character-count maps, not only the set of characters."],rules:{requireLoop:true,forbiddenNames:["sorted","Counter"]},cases:cases("is_anagram",[
      ["Reordered",["listen","silent"],true],["Different",["hello","world"],false],["Empty",["",""],true],["Unequal length",["a","aa"],false],["Repeated counts",["aab","abb"],false],["Case matters",["A","a"],false],["Mixed case rearranged",["Aa","aA"],true],["Space counted",["a b","ab "],true],["Missing space",["a b","ab"],false],["Unicode character",["été","téé"],true],
    ])},
  },
  {
    id:"arena-python-readings",after:6,title:"Validate supplied readings",reviewRequired:true,
    concepts:["Type conversion", "Exceptions", "Boundary checks", "Lists"],
    drill:{id:"arena-python-readings-v1",title:"A bounded integer dataset",brief:"Write valid_readings(values, lower, upper). values contains strings. Return True only if lower <= upper and every string converts with int() to a value within the inclusive bounds. An empty list is valid when the bounds are valid. Return False on a failed conversion. Do not mutate values. No real sensor or file is connected. Final evidence requires review.",starter:"def valid_readings(values, lower, upper):\n    # Check bounds, convert each string and handle conversion errors.\n    pass\n",hints:["Reject reversed bounds before checking the list.","Wrap integer conversion in a suitable exception handler.","Equality at either boundary is allowed."],rules:{requireLoop:true},cases:cases("valid_readings",[
      ["Normal",[["2","3"],0,5],true],["Boundaries",[["0","5"],0,5],true],["Below",[["-1"],0,5],false],["Above",[["6"],0,5],false],["Invalid text",[["abc"],0,5],false],["Decimal",[["2.5"],0,5],false],["Whitespace",[[" 2 "],0,5],true],["Empty valid",[[],0,5],true],["Reversed bounds",[[],5,0],false],
    ])},
  },
  {
    id:"arena-python-roster",after:8,title:"Reconcile a workshop roster",reviewRequired:true,
    concepts:["Tuples", "Sets", "Dictionaries", "Duplicate handling"],
    drill:{id:"arena-python-roster-v1",title:"Exactly the expected attendees",brief:"Write roster_matches(records, expected). records contains (name, attended) pairs. Count a name only when attended is exactly True, then compare the unique names with the supplied expected list. Duplicate attendance records and duplicate expected names do not change membership. Names are case-sensitive. Return a Boolean; do not mutate inputs. Final evidence requires review.",starter:"def roster_matches(records, expected):\n    # Accumulate unique attendees and compare membership.\n    pass\n",hints:["A set represents membership without repeated counts.","The Boolean field must be exactly True, not merely truthy.","Check extra attendees as well as missing attendees."],rules:{requireLoop:true},cases:cases("roster_matches",[
      ["Empty",[[],[]],true],["Present",[[["Ada",true]],["Ada"]],true],["Absent",[[["Ada",false]],["Ada"]],false],["Duplicate",[[["Ada",true],["Ada",true]],["Ada","Ada"]],true],["Extra",[[["Ada",true],["Ben",true]],["Ada"]],false],["Case",[[["ada",true]],["Ada"]],false],["Truthy not Boolean",[[["Ada",1]],["Ada"]],false],["Ignored absent",[[["Ada",true],["Ben",false]],["Ada"]],true],
    ])},
  },
  {
    id:"arena-python-report",after:10,title:"Process a bounded text report",reviewRequired:true,
    concepts:["Text data", "Parsing", "Functions", "Error handling"],
    drill:{id:"arena-python-report-v1",title:"Reconcile a supplied report",brief:"Write report_matches(text, expected). Each nonblank line is item,quantity with exactly one comma, a nonempty stripped item and an integer quantity. Ignore blank lines; sum quantities, including negative corrections. Return False for any malformed line or if the total differs from expected. There is no header. An empty report totals zero. This uses supplied text, not host filesystem access. Final evidence requires review.",starter:"def report_matches(text, expected):\n    # Split lines, validate fields and accumulate integer quantities.\n    pass\n",hints:["Ignore blank lines before splitting fields.","Validate the number of fields and stripped item name.","Handle invalid integer quantities and compare the final total."],rules:{requireLoop:true},cases:cases("report_matches",[
      ["Empty",["",0],true],["Normal",["pen,2\nbook,3",5],true],["Correction",["pen,5\npen,-2",3],true],["Whitespace",[" pen , 2 \n\nbook,3",5],true],["Wrong total",["pen,2",3],false],["Missing comma",["pen 2",2],false],["Extra field",["pen,2,3",2],false],["Empty name",[",2",2],false],["Invalid quantity",["pen,two",0],false],
    ])},
  },
];
