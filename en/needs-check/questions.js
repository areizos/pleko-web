/* pleko needs check: every question lives here (English).
   One list feeds two things: this page, and the n8n flow that writes the
   summary (run `node _needs/build-n8n.js` after any change and paste the
   result into the flow's "Check and build" step).
   Rules: we ask for kinds of things, never content. No passwords, no client
   names, no amounts, no health data. `sensitive: true` adds a
   "Prefer not to say" button. Only first name and email are required. */
window.PLEKO_NEEDS = {
  version: 1,
  scale: [
    { id: 'sorted', label: 'Sorted' },
    { id: 'smoother', label: 'Could be smoother' },
    { id: 'hand', label: "I'd love a hand" }
  ],
  /* `key: true` marks the most telling question of an area: it is the only one
     asked when the answer was "Could be smoother", and in the short version. */
  areas: [
    { id: 'passwords', title: 'Passwords and account security', short: 'Passwords and security',
      hint: 'How you keep logins, and how well your main accounts are locked.',
      questions: [
        { id: 'pw_keep', key: true, sensitive: true, type: 'one', q: 'How do you keep your passwords today?',
          note: 'Only how you keep them. Never the passwords themselves.',
          options: [['memory', 'In my head'], ['browser', 'Saved in my browser'], ['notebook', 'In a notebook'], ['manager', 'In a password manager'], ['mix', 'A mix of these']] },
        { id: 'pw_2fa', sensitive: true, type: 'one', q: 'Do you have a second step (a code on your phone) on email and banking?',
          options: [['all', 'Yes, on all of them'], ['some', 'On some'], ['notsure', 'Not sure'], ['no', 'No']] },
        { id: 'pw_share', sensitive: true, type: 'one', q: 'Do you share logins with anyone, like an assistant, an accountant or a partner?',
          options: [['never', 'Never'], ['sometimes', 'Sometimes'], ['yes', 'Yes']] },
        { id: 'pw_share_how', sensitive: true, type: 'one', q: 'How do you share those logins?', showIf: { q: 'pw_share', is: ['sometimes', 'yes'] },
          options: [['message', 'By message or email'], ['doc', 'In a shared document'], ['manager', 'Through a password manager'], ['spoken', 'I tell them in person']] },
        { id: 'pw_worry', sensitive: true, type: 'one', q: 'What worries you most?',
          options: [['locked', 'Losing access to my accounts'], ['breakin', 'Someone getting in'], ['trust', 'What my clients would think'], ['unknown', "I don't know where I stand"]] }
      ] },
    { id: 'invoicing', title: 'Invoicing and money admin', short: 'Invoicing and money admin',
      hint: 'Invoices, receipts, chasing payments, tax time.',
      questions: [
        { id: 'inv_pain', key: true, type: 'many', q: 'Which parts are a pain?',
          options: [['making', 'Making invoices'], ['chasing', 'Chasing payments'], ['receipts', 'Collecting receipts'], ['overview', 'Knowing where I stand'], ['tax', 'Tax time']] },
        { id: 'inv_how', type: 'one', q: 'How do you invoice today?',
          options: [['holded', 'Holded'], ['software', 'Other invoicing software'], ['office', 'Word or Excel'], ['hand', 'By hand']] },
        { id: 'inv_receipts', type: 'one', q: 'How do receipts reach you?',
          options: [['email', 'By email'], ['photo', 'I take photos'], ['paper', 'On paper'], ['mixed', 'A mix']] },
        { id: 'inv_gestor', sensitive: true, type: 'one', q: 'Do you use a gestor (a tax and accounts adviser)?',
          options: [['gestor', 'Yes, a gestor'], ['abroad', 'An accountant abroad'], ['self', 'I do it myself'], ['notsure', 'Not sure yet']] },
        { id: 'inv_gestor_how', sensitive: true, type: 'one', q: 'How do you pass invoices and receipts to your gestor or accountant?', showIf: { q: 'inv_gestor', is: ['gestor', 'abroad'] },
          options: [['email', 'By email'], ['portal', 'Their portal or app'], ['folder', 'A shared folder'], ['paper', 'On paper']] }
      ] },
    { id: 'organising', title: 'Organising my work and projects', short: 'Organising my work',
      hint: 'Tasks, deadlines, follow-ups, keeping track of clients.',
      questions: [
        { id: 'org_slips', key: true, type: 'many', q: 'What tends to slip?',
          options: [['deadlines', 'Deadlines'], ['followups', 'Follow-ups'], ['waiting', 'Clients left waiting'], ['ideas', 'Ideas I never get back to']] },
        { id: 'org_where', type: 'one', q: 'Where do your tasks live today?',
          options: [['head', 'In my head'], ['paper', 'On paper'], ['notes', 'A notes app'], ['tool', 'Notion or a similar tool'], ['email', 'My inbox']] },
        { id: 'org_team', type: 'one', showIf: { q: 'team', is: ['2to5', '6to20', '20plus'] }, q: 'Do you work alone or with others?',
          options: [['alone', 'Alone'], ['assistant', 'With an assistant'], ['team', 'In a team']] },
        { id: 'org_tried', type: 'one', q: 'Have you tried a tool that did not stick?',
          options: [['yes', 'Yes'], ['no', 'No']] }
      ] },
    { id: 'admin', title: 'Repetitive admin: emails, forms, reminders', short: 'Repetitive admin',
      hint: 'The same small jobs, again and again.',
      questions: [
        { id: 'adm_jobs', key: true, type: 'many', q: 'Which jobs repeat the most?',
          options: [['copying', 'Copying data between tools'], ['emails', 'Writing the same emails'], ['bookings', 'Bookings and reminders'], ['forms', 'Moving form answers into a spreadsheet'], ['reports', 'Building reports'], ['onboarding', 'Setting up new clients']] },
        { id: 'adm_hours', type: 'one', q: 'About how many hours a week do these repetitive jobs take you?',
          options: [['u2', 'Under 2'], ['2to5', '2 to 5'], ['5to10', '5 to 10'], ['o10', 'More than 10']] },
        { id: 'adm_tools', type: 'many', q: 'Which tools do those repetitive jobs happen in?',
          options: [['gmail', 'Gmail'], ['outlook', 'Outlook'], ['gsheets', 'Google Sheets'], ['excel', 'Excel'], ['notion', 'Notion'], ['holded', 'Holded'], ['whatsapp', 'WhatsApp'], ['other', 'Something else']] },
        { id: 'adm_same', type: 'one', q: 'Are those jobs the same steps every time?',
          options: [['yes', 'Yes'], ['mostly', 'Mostly'], ['depends', 'It depends']] }
      ] },
    { id: 'found', title: 'Being found online', short: 'Being found online',
      hint: 'How you show up on Google and in AI answers.',
      questions: [
        { id: 'fnd_want', key: true, type: 'one', q: 'What would you want most?',
          options: [['clients', 'More clients from search'], ['professional', 'To look more professional'], ['know', 'Just to know where I stand']] },
        { id: 'fnd_site', type: 'one', q: 'Do you have a website?',
          options: [['yes', 'Yes'], ['platform', 'A profile on a platform'], ['no', 'No']] },
        { id: 'fnd_from', type: 'many', q: 'Where do new clients come from today?',
          options: [['referrals', 'Referrals'], ['google', 'Google'], ['social', 'Social media'], ['ads', 'Ads'], ['notsure', 'Not sure']] },
        { id: 'fnd_gbp', type: 'one', q: 'Do you have a Google Business profile?',
          options: [['yes', 'Yes'], ['no', 'No'], ['notsure', 'Not sure']] }
      ] },
    { id: 'meetings', title: 'Meeting notes and follow-ups', short: 'Meeting notes',
      hint: 'What happens after your calls and meetings with clients or your team.',
      note: 'This is about your own meetings and calls, with your clients or your team. Never tell me what was said in them.',
      questions: [
        { id: 'mt_help', key: true, type: 'many', q: 'After a meeting with a client or your team, what would help you most?',
          options: [['summary', 'A summary'], ['tasks', 'A task list'], ['followup', 'A follow-up email draft'], ['filed', 'Notes filed where I can find them']] },
        { id: 'mt_count', type: 'one', q: 'How many client or team meetings and calls do you have a week?',
          options: [['0to2', '0 to 2'], ['3to8', '3 to 8'], ['9plus', '9 or more']] },
        { id: 'mt_after', type: 'one', q: 'What do you do after one of those meetings today?',
          options: [['hand', 'I write notes by hand'], ['record', 'I record it'], ['nothing', 'Nothing']] },
        { id: 'mt_consent', sensitive: true, type: 'one', q: 'Do you ask people before recording a meeting?',
          options: [['always', 'Always'], ['sometimes', 'Sometimes'], ['never', 'Never'], ['norecord', "I don't record"]] }
      ] },
    { id: 'ai', title: 'My AI, set up around my business', short: 'My AI set-up',
      hint: 'An assistant that knows your business, so you stop explaining it every time.',
      questions: [
        { id: 'ai_knows', key: true, type: 'one', q: 'Have you set up your AI so it already knows your business?',
          note: 'For example saved instructions, a project or custom settings in ChatGPT or Claude, so you don\'t explain who you are each time.',
          options: [['explain', 'No, I explain it every time'], ['saved', 'Yes, with saved instructions or a project'], ['none', "I don't use AI yet"]] },
        { id: 'ai_which', type: 'many', q: 'Which AI do you use?',
          options: [['claude', 'Claude'], ['chatgpt', 'ChatGPT'], ['gemini', 'Gemini'], ['copilot', 'Copilot'], ['none', 'None yet']] },
        { id: 'ai_plan', sensitive: true, type: 'one', q: 'Which plan of your AI are you on?',
          options: [['free', 'Free'], ['paid', 'Paid'], ['notsure', 'Not sure']] },
        { id: 'ai_train', sensitive: true, type: 'one', q: 'Do you know if your chats are used to train it?',
          options: [['off', 'Yes, I switched it off'], ['on', 'Yes, and it is on'], ['noidea', 'No idea']] },
        { id: 'ai_want', type: 'many', q: 'What should your AI know about you?', note: 'Kinds of things only.',
          options: [['style', 'My writing style'], ['services', 'My services and prices'], ['clients', 'How I handle clients'], ['templates', 'My templates']] }
      ] },
    { id: 'messages', title: 'Answering the same client messages', short: 'Client messages',
      hint: 'The questions people ask you again and again.',
      questions: [
        { id: 'msg_share', key: true, type: 'one', q: 'How many of your messages are the same few questions?',
          options: [['few', 'A few'], ['half', 'About half'], ['most', 'Most of them']] },
        { id: 'msg_where', type: 'many', q: 'Where do those repeated questions arrive?',
          options: [['email', 'Email'], ['whatsapp', 'WhatsApp'], ['instagram', 'Instagram'], ['webform', 'A form on my website']] },
        { id: 'msg_count', type: 'one', q: 'About how many client messages do you get a week?',
          options: [['u10', 'Under 10'], ['10to50', '10 to 50'], ['o50', 'More than 50']] }
      ] }
  ],
  /* Shown only when every area was "Sorted" (or skipped). */
  notSure: [
    { id: 'ns_disliked', type: 'many', q: 'What did you do last week that you did not enjoy?',
      options: [['paperwork', 'Paperwork'], ['chasing', 'Chasing people'], ['searching', 'Searching for things'], ['repeating', 'Doing the same thing twice'], ['nothing', 'Nothing comes to mind']] },
    { id: 'ns_putoff', type: 'text', sensitive: true, q: 'What do you keep putting off?' },
    { id: 'ns_calmer', type: 'text', sensitive: true, q: 'What would make your week calmer?' }
  ],
  about: {
    what: { id: 'what', type: 'text', sensitive: true, q: 'In one line: what do you do, and who for?' },
    team: { id: 'team', type: 'one', q: 'Do you work on your own, or with other people?',
      options: [['solo', 'Just me'], ['2to5', '2 to 5'], ['6to20', '6 to 20'], ['20plus', 'More than 20']] }
  },
  /* Asked of everyone in the short (pioneer partner) version. */
  pioneer: [
    { id: 'tools', type: 'many', q: 'Which tools do you use every day?',
      options: [['gmail', 'Gmail'], ['outlook', 'Outlook'], ['gcal', 'Google Calendar'], ['gsheets', 'Google Sheets'], ['excel', 'Excel'], ['notion', 'Notion'], ['holded', 'Holded'], ['whatsapp', 'WhatsApp'], ['other', 'Something else']] },
    { ref: 'pw_keep' }, { ref: 'pw_2fa' },
    { ref: 'ai_which' }, { ref: 'ai_plan' }, { ref: 'ai_train' }
  ],
  close: [
    { id: 'worth', type: 'text', sensitive: true, q: 'What is the one thing that, if it were gone in three months, would make this worth it?' },
    { id: 'never', type: 'text', sensitive: true, q: 'Is there anything you never want automated?' },
    { id: 'workstyle', type: 'one', q: 'How do you like to work with someone?',
      options: [['written', 'In writing'], ['call', 'On a call'], ['voice', 'By voice note'], ['mix', 'A mix']] },
    { id: 'when', leadOnly: true, type: 'one', q: 'When would you like to sort this out?',
      options: [['now', 'Now'], ['1to3', 'In 1 to 3 months'], ['exploring', 'Just exploring']] },
    { id: 'role', leadOnly: true, type: 'one', showIf: { q: 'team', is: ['2to5', '6to20', '20plus'] }, q: 'What is your part in the decision?',
      options: [['decide', 'I decide'], ['influence', 'I influence it'], ['research', "I'm looking into it for someone else"]] }
  ]
};
