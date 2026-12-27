# Manual QA for ReleaseTrack
Mark each result only after testing on your device or browser.
- [ ] Initial data renders; 0/4 checklist and 1 blocker initially.
- [ ] New issue rejects blank fields and shows useful message.
- [ ] Valid issue appears in list after submitting.
- [ ] Search by part of title; unmatched text shows empty state.
- [ ] Change a blocker to In progress and then Resolved; blocker count decreases.
- [ ] Reopen it; blocker count increases.
- [ ] Toggle four checks; readiness still blocked while high/critical issue is active.
- [ ] Resolve all High/Critical issues; readiness switches to READY when all checks are checked.
- [ ] Refresh the browser or restart the app; data persists.
- [ ] Check small-screen layout and accessibility labels.
- [ ] No sensitive data in storage, repository or logs.
- [ ] Verify preview APK on a real device after EAS build.
