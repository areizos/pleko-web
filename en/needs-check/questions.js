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
    { id: 'sorted', label: 'No problem here' },
    { id: 'smoother', label: 'It works, but it costs me time' },
    { id: 'hand', label: 'I need help with this' },
    { id: 'problem', label: 'This is a real problem' }
  ],
  /* `key: true` marks the most telling question of an area: it is the only one
     asked when the answer was "Could be smoother", and in the short version. */
  areas: [
    { id: 'passwords', title: 'Passwords and account security', short: 'Passwords and security',
      hint: 'How you keep your passwords, and how well your main accounts are protected.',
      questions: [
        { id: 'pw_keep', key: true, sensitive: true, type: 'one', q: 'How do you keep your passwords today?',
          note: 'Only how you keep them. Please never write the passwords themselves.',
          options: [['memory', 'I remember them'], ['browser', 'Saved in my browser'], ['notebook', 'In a notebook'], ['manager', 'In a password manager'], ['mix', 'A mix of these']] },
        { id: 'pw_2fa', sensitive: true, type: 'one', q: 'Do your email and bank accounts ask for a second step (a code on your phone) when you log in?',
          options: [['all', 'Yes, all of them'], ['some', 'Some of them'], ['notsure', 'I am not sure'], ['no', 'No']] },
        { id: 'pw_share', sensitive: true, type: 'one', q: 'Do you share passwords with anyone, for example an assistant, an accountant or a partner?',
          options: [['never', 'Never'], ['sometimes', 'Sometimes'], ['yes', 'Yes']] },
        { id: 'pw_share_how', sensitive: true, type: 'one', q: 'How do you share those passwords?', showIf: { q: 'pw_share', is: ['sometimes', 'yes'] },
          options: [['message', 'By message or email'], ['doc', 'In a shared document'], ['manager', 'Through a password manager'], ['spoken', 'I tell them in person']] }
      ] },
    { id: 'invoicing', title: 'Invoicing and money admin', short: 'Invoicing and money admin',
      hint: 'Invoices, receipts, late payments, tax returns.',
      questions: [
        { id: 'inv_pain', key: true, type: 'many', q: 'Which parts take too much of your time or energy?',
          options: [['making', 'Making invoices'], ['chasing', 'Asking for late payments'], ['receipts', 'Collecting receipts'], ['overview', 'Knowing my numbers'], ['tax', 'Preparing tax returns']] },
        { id: 'inv_how', type: 'one', q: 'How do you invoice today?',
          options: [['holded', 'Holded'], ['software', 'Other invoicing software'], ['office', 'Word or Excel'], ['hand', 'By hand']] },
        { id: 'inv_gestor', sensitive: true, type: 'one', q: 'Do you use a gestor (a tax and accounts adviser)?',
          options: [['gestor', 'Yes, a gestor'], ['abroad', 'An accountant abroad'], ['self', 'I do it myself'], ['notsure', 'I am not sure yet']] },
        { id: 'inv_gestor_how', sensitive: true, type: 'one', q: 'How do you pass invoices and receipts to your gestor or accountant?', showIf: { q: 'inv_gestor', is: ['gestor', 'abroad'] },
          options: [['email', 'By email'], ['portal', 'Their portal or app'], ['folder', 'A shared folder'], ['paper', 'On paper']] }
      ] },
    { id: 'organising', title: 'Organising my work and projects', short: 'Organising my work',
      hint: 'Tasks, deadlines, reminders, keeping track of clients.',
      questions: [
        { id: 'org_slips', key: true, type: 'many', q: 'What do you sometimes forget, or leave too late?',
          options: [['deadlines', 'Deadlines'], ['followups', 'Replying to people'], ['waiting', 'Clients who are waiting for me'], ['ideas', 'Ideas I never return to']] },
        { id: 'org_where', type: 'one', q: 'Where do you keep your list of tasks today?',
          options: [['head', 'In my head'], ['paper', 'On paper'], ['notes', 'A notes app'], ['tool', 'Notion or a similar tool'], ['email', 'My email inbox']] }
      ] },
    { id: 'admin', title: 'Repetitive admin: emails, forms, reminders', short: 'Repetitive admin',
      hint: 'The same small tasks, again and again.',
      questions: [
        { id: 'adm_hours', key: true, type: 'one', q: 'About how many hours a week do these repetitive tasks take?',
          options: [['u2', 'Under 2'], ['2to5', '2 to 5'], ['5to10', '5 to 10'], ['o10', 'More than 10']] }
      ] },
    { id: 'found', title: 'Being easy to find online', short: 'Being found online',
      hint: 'How you appear on Google and in AI answers.',
      questions: [
        { id: 'fnd_want', key: true, type: 'one', q: 'When people search for you or your services online, what do you want most?',
          options: [['clients', 'More new clients find me'], ['professional', 'I look more professional'], ['know', 'First, I want to know how I appear today']] },
        { id: 'fnd_site', type: 'one', q: 'Do you have a website?',
          options: [['yes', 'Yes'], ['platform', 'Only a profile on a platform'], ['no', 'No']] },
        { id: 'fnd_from', type: 'many', q: 'Where do your new clients come from today?',
          options: [['referrals', 'Recommendations'], ['google', 'Google'], ['social', 'Social media'], ['ads', 'Ads'], ['notsure', 'I am not sure']] }
      ] },
    { id: 'meetings', title: 'Meeting notes and follow-ups', short: 'Meeting notes',
      hint: 'What happens after your calls and meetings with clients or your team.',
      note: 'This is about your own meetings and calls, with your clients or your team. Please do not tell me what was said in them.',
      questions: [
        { id: 'mt_help', key: true, type: 'many', q: 'After a meeting with a client or your team, what would help you most?',
          options: [['summary', 'A summary'], ['tasks', 'A list of tasks'], ['followup', 'A draft of the follow-up email'], ['filed', 'Notes saved where I can find them']] },
        { id: 'mt_after', type: 'one', q: 'What do you do after one of those meetings today?',
          options: [['hand', 'I write notes by hand'], ['record', 'I record it'], ['nothing', 'Nothing']] },
        { id: 'mt_consent', sensitive: true, type: 'one', showIf: { q: 'mt_after', is: ['record'] }, q: 'Do you ask people for permission before you record a meeting?',
          options: [['always', 'Always'], ['sometimes', 'Sometimes'], ['never', 'Never'], ['norecord', 'I do not record']] }
      ] },
    { id: 'ai', title: 'Using AI to save time in my work', short: 'Using AI in my work',
      hint: 'Learning to use AI well in your daily work, and setting it up so it already knows your business.',
      questions: [
        { id: 'ai_knows', key: true, type: 'one', q: 'Have you set up your AI so it already knows your business?',
          note: 'For example saved instructions, a project or custom settings in ChatGPT or Claude, so you do not explain who you are each time.',
          options: [['explain', 'No, I explain it every time'], ['saved', 'Yes, with saved instructions or a project'], ['none', 'I do not use AI yet']] },
        { id: 'ai_which', type: 'many', q: 'Which AI do you use?',
          options: [['claude', 'Claude'], ['chatgpt', 'ChatGPT'], ['gemini', 'Gemini'], ['copilot', 'Copilot'], ['none', 'None yet']] },
        { id: 'ai_plan', sensitive: true, type: 'one', q: 'Is your AI plan free or paid?',
          options: [['free', 'Free'], ['paid', 'Paid'], ['notsure', 'I am not sure']] },
        { id: 'ai_train', sensitive: true, type: 'one', q: 'Do you know if your conversations are used to train the AI?',
          options: [['off', 'Yes, and I turned it off'], ['on', 'Yes, and it is turned on'], ['noidea', 'I do not know']] }
      ] },
    { id: 'messages', title: 'Answering the same client questions', short: 'Client messages',
      hint: 'The questions clients ask you again and again.',
      questions: [
        { id: 'msg_share', key: true, type: 'one', q: 'How many of the messages you receive ask the same few questions?',
          options: [['few', 'A few'], ['half', 'About half'], ['most', 'Most of them']] },
        { id: 'msg_where', type: 'many', q: 'Where do you receive those repeated questions?',
          options: [['email', 'Email'], ['whatsapp', 'WhatsApp'], ['instagram', 'Instagram'], ['webform', 'A form on my website']] }
      ] }
  ],
  /* Shown only when every area was "Sorted" (or skipped). */
  notSure: [
    { id: 'ns_disliked', type: 'many', q: 'Which tasks did you not enjoy last week?',
      options: [['paperwork', 'Paperwork'], ['chasing', 'Reminding people'], ['searching', 'Searching for things'], ['repeating', 'Doing the same thing twice'], ['nothing', 'Nothing comes to mind']] },
    { id: 'ns_putoff', type: 'text', sensitive: true, q: 'Which task do you keep postponing?' },
    { id: 'ns_calmer', type: 'text', sensitive: true, q: 'What would make your week calmer?' }
  ],
  about: {
    /* The very first question, in every version. */
    byhand: { id: 'byhand', type: 'many', q: 'What do you keep doing by hand?',
      options: [['copying', 'Copying information between tools'], ['emails', 'Writing the same emails'], ['bookings', 'Bookings and reminders'], ['forms', 'Copying form answers into a spreadsheet'], ['reports', 'Preparing reports'], ['onboarding', 'Setting up new clients'], ['other', 'Something else'], ['nothing', 'Nothing comes to mind']] },
    what: { id: 'what', type: 'text', sensitive: true, q: 'In one sentence: what do you do, and who are your clients?' },
    tools: { id: 'tools', type: 'many', q: 'Which tools do you use for your work today?',
      note: 'Tick everything you use, even a little. It helps me understand how you work.',
      options: [['gmail', 'Gmail'], ['outlook', 'Outlook'], ['gcal', 'Google Calendar'], ['gdrive', 'Google Drive or Docs'], ['gsheets', 'Google Sheets'], ['office', 'Word or Excel'], ['notion', 'Notion'], ['holded', 'Holded'], ['otherinv', 'Other invoicing software'], ['whatsapp', 'WhatsApp'], ['wabusiness', 'WhatsApp Business'], ['instagram', 'Instagram'], ['linkedin', 'LinkedIn'], ['booking', 'A booking tool (Calendly, Cal.com)'], ['video', 'Zoom, Meet or Teams'], ['stripe', 'Stripe or another payment tool'], ['canva', 'Canva'], ['chatgpt', 'ChatGPT'], ['claude', 'Claude'], ['pwmanager', 'A password manager'], ['other', 'Something else']] },
    team: { id: 'team', type: 'one', q: 'Do you work alone, or with other people?',
      options: [['solo', 'Just me'], ['2to5', '2 to 5'], ['6to20', '6 to 20'], ['20plus', 'More than 20']] }
  },
  /* Asked of everyone in the short (pioneer partner) version. */
  pioneer: [
    { ref: 'pw_keep' }, { ref: 'pw_2fa' },
    { ref: 'ai_which' }, { ref: 'ai_plan' }, { ref: 'ai_train' }
  ],
  close: [
    { id: 'worth', type: 'text', sensitive: true, q: 'Imagine your work three months from now. Which one problem would you most like to have solved by then?',
      note: 'For example: "I no longer spend my Sunday evenings on invoices."',
      suggest: ['Less time on admin', 'Invoices sent and paid on time', 'Nothing forgotten or left too late', 'Faster replies to clients', 'My passwords and accounts safe', 'More clients finding me online', 'Knowing how to use AI in my work', 'More free time'] },
    { id: 'never', type: 'text', sensitive: true, q: 'Is there anything you never want to be automated?' },
    { id: 'when', leadOnly: true, type: 'one', q: 'When would you like to start?',
      options: [['now', 'Now'], ['1to3', 'In 1 to 3 months'], ['exploring', 'Just exploring']] },
    { id: 'role', leadOnly: true, type: 'one', showIf: { q: 'team', is: ['2to5', '6to20', '20plus'] }, q: 'Who makes the decision?',
      options: [['decide', 'I decide'], ['influence', 'I decide with others'], ['research', 'I am asking for someone else']] }
  ]
};
