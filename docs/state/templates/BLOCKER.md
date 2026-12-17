# BLOCKER REPORT  (trigger: 3 genuinely different attempts failed — 3-STRIKE RULE)
Symptom:      <what fails, exact error>
Attempts:     1. … + evidence  2. … + evidence  3. … + evidence
Hypotheses:   <ranked>
Options:      <with trade-offs>
Recommendation: <one>
Ask:          <the specific decision needed from user>

---
## WORKED EXAMPLE (illustrative)
Symptom:    Stripe webhook returns 400 "signature verification failed" in staging
Attempts:   1. used raw body parser → still 400 (log)  2. re-copied whsec_ secret → still 400
            3. checked Stripe CLI forwarding version → mismatch found (output)
Hypotheses: (a) body parsed before verify  (b) wrong endpoint secret  (c) CLI version skew
Options:    pin Stripe CLI version · use raw-body route segment config · verify against dashboard secret
Recommendation: raw-body route config + dashboard endpoint secret (not CLI)
Ask:        Confirm staging webhook secret source so I can proceed with WO-009
