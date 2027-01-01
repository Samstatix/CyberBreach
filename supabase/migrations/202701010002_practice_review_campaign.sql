-- Keep practice identifiers 0–7 stable. Batch B7 uses 8.
alter table public.practice_handovers
 drop constraint practice_handovers_track_check,
 add constraint practice_handovers_track_check check (track between 0 and 8);
