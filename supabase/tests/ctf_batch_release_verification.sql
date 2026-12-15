-- Verify the beginner CTF batch after applying the migration twice.
do $$
declare
  v_total integer;
  v_categories integer;
  v_bad integer;
  v_published integer;
  v_drafts integer;
begin
  select count(*) into v_total
  from public.challenges
  where slug in (
    'web-cookie-boundary','web-role-matrix',
    'crypto-byte-encoding','crypto-hash-match',
    'reverse-header-triage','reverse-branch-trace',
    'pwn-buffer-boundary','pwn-mitigation-map',
    'forensics-timeline-order','forensics-integrity-chain',
    'osint-source-provenance','osint-metadata-context'
  );
  if v_total <> 12 then
    raise exception 'Expected twelve beginner CTF rows, found %', v_total;
  end if;

  select count(distinct category_id) into v_categories
  from public.challenges
  where slug like 'web-%'
     or slug like 'crypto-%'
     or slug like 'reverse-%'
     or slug like 'pwn-%'
     or slug like 'forensics-%'
     or slug like 'osint-%';
  if v_categories <> 6 then
    raise exception 'Expected six represented CTF categories, found %', v_categories;
  end if;

  select count(*) into v_bad
  from (
    select category_id
    from public.challenges
    where slug in (
      'web-cookie-boundary','web-role-matrix',
      'crypto-byte-encoding','crypto-hash-match',
      'reverse-header-triage','reverse-branch-trace',
      'pwn-buffer-boundary','pwn-mitigation-map',
      'forensics-timeline-order','forensics-integrity-chain',
      'osint-source-provenance','osint-metadata-context'
    )
    group by category_id
    having count(*) <> 2
  ) as category_counts;
  if v_bad <> 0 then
    raise exception 'Every discipline must receive exactly two beginner challenges';
  end if;

  select count(*) into v_bad
  from public.challenges
  where slug in (
    'web-cookie-boundary','web-role-matrix',
    'crypto-byte-encoding','crypto-hash-match',
    'reverse-header-triage','reverse-branch-trace',
    'pwn-buffer-boundary','pwn-mitigation-map',
    'forensics-timeline-order','forensics-integrity-chain',
    'osint-source-provenance','osint-metadata-context'
  )
  and (
    difficulty <> 'easy'
    or points <> 75
    or estimated_minutes not between 10 and 20
    or jsonb_array_length(hints) <> 3
    or description_md not like '%proof_b64=%'
  );
  if v_bad <> 0 then
    raise exception 'Found % beginner CTF rows with invalid difficulty, scoring, hints or evidence', v_bad;
  end if;

  select count(*) filter (where status = 'published'),
         count(*) filter (where status = 'draft')
  into v_published, v_drafts
  from public.challenges
  where slug in (
    'web-cookie-boundary','web-role-matrix',
    'crypto-byte-encoding','crypto-hash-match',
    'reverse-header-triage','reverse-branch-trace',
    'pwn-buffer-boundary','pwn-mitigation-map',
    'forensics-timeline-order','forensics-integrity-chain',
    'osint-source-provenance','osint-metadata-context'
  );

  if v_published <> 1 or v_drafts <> 11 then
    raise exception 'Idempotent migration did not preserve the one published row: published %, drafts %', v_published, v_drafts;
  end if;
end;
$$;

-- The easy tier must be accepted, while an unknown tier must remain rejected.
do $$
declare
  v_category_id uuid;
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'challenges_difficulty_check'
      and conrelid = 'public.challenges'::regclass
  ) then
    raise exception 'Expected challenges_difficulty_check constraint';
  end if;

  select id into v_category_id from public.challenge_categories where slug = 'web-exploitation';
  begin
    insert into public.challenges (
      category_id, slug, title, summary, description_md, difficulty, points, status
    ) values (
      v_category_id, 'ci-invalid-difficulty', 'Invalid tier', 'Invalid tier test',
      'This row must not be inserted.', 'impossible', 10, 'draft'
    );
    raise exception 'Unknown challenge difficulty unexpectedly passed the database constraint';
  exception when check_violation then
    null;
  end;
end;
$$;
