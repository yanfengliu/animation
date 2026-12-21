# Auditing mutation kills

The [full mutation proof](policies/rules/full-mutation-proof.md) needs both a `CLEAN` result for the intended snapshot in `tmp/proof-final/all.done` and an audit of timing failures. A stopped runner can exit zero. Check the commit against `revision.txt` and use the tests under `tree/` in that proof directory to interpret line numbers.

In each `batch-*.log`, read the `CHECK` messages under each `KILLED` mutant. The [mutation runner](../tests/mutate.mjs) counts an assertion failure as a kill even when the test missed its observation window. An `ERROR` alone never kills a mutant. The printed location can be an enclosing call, so match the message as well as the line.

## Timing check bounds

| Finding | Where to look | What could invalidate the observation |
| --- | --- | --- |
| F98 | `tests/sequence.test.mjs:283` in `shootAt` | A stall can hide an entire capture hold. Waiting 25 s for it can also miss the next hold, which then fails with `not reached within 25000 ms` before the retry. A miss at the last hold, “world”, goes straight to the retry with a 60 s wait. |
| F99 | `tests/illusion.test.mjs:721` | A tour shot missed the hold at E on both attempts, including the fresh page. The test waits at least 6.6 s from the first frame and 1.5 s from `window.__atE`. A slow draw delays that timestamp and can push the shot outside the hold. |
| F100 | `tests/sequence.test.mjs:649` (start check at 641) | A slow first draw can leave less than 1.2 s between the logged first and last frames of a 1.5 s start hold. |
| F100 | `tests/motion.test.mjs:98–99` | A release reaching the page 60 ms or more after the last move prevents the control fling from coasting. |
| F100 | `tests/sequence.test.mjs:465` | Both Tab screenshots must fit inside the 6.5 s that capture stays at “hello world”. |
| F100 | `tests/sequence.test.mjs:754` (state check at 749) | A shot and its reads taking over about 8.9 s can find the camera two targets ahead. Check the before and after states when the camera was reported away from the expected eye. |
| F100 | `tests/sequence.test.mjs:609` (may print 602) | The 8 s wait for the face after switching to reduced motion can expire before the cut assertion at 624 runs. This was the only failure for `reduced-switch-glides-on` in one run. |

For each suspect kill, establish which assertion detected the intended defect. If a timing miss is the only evidence, leave the mutant unproven. Once the runner has stopped, save a copy of the suspect log and move aside just its matching `batch-NN.done` marker. Otherwise the [batch runner](work/1_sentence-sequence/proof-batches.sh) skips the batch. Resume with `bash docs/work/1_sentence-sequence/proof-batches.sh` on the same snapshot, keep other browser work idle and inspect the new messages and `all.done`.
