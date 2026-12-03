# Saved child model input

`grouped-child-reader-20.6.0.json.gz` contains a serialized synthetic two-child
recording and both native reader responses. It was captured with the same
grouped-child procedure used for Lens #91: one Sequence, two `dynamic-grouped`
Agents, distinct synthetic system prompts, and a scripted provider returning
one response and no tool calls. The recorder was saved to the in-memory
artifact port and reopened before calling `readInvocationModelInput` for each
child. The exported view prompts/messages and receipt hashes were compared with
the actual scripted-provider requests.

The producer used published AgentFootprint 20.6.0 (npm archive SHA-1
`e73b110e6433b77b5b855107129de4ffee406a90`), FootPrintJS 14.5.0 and
AgentFootprint's Foottrace 2.3.2 dependency. Both display stops are 15 and
both saved native call indices are 16. The compressed fixture is used with
Lens's existing dev cohort. Tests need no producer installation or network.
