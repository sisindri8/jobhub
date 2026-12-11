-- 002: Contact messages, Google/AdSense settings, trust pages and launch articles.
-- Safe to run once after 001_init.sql. Re-running is harmless: every insert skips rows that already exist,
-- so pages/articles you have already edited in Admin are never overwritten.

-- ===== contact form storage =====
create table if not exists contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  subject text check (char_length(subject) <= 150),
  message text not null check (char_length(message) between 10 and 5000),
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists contact_messages_created on contact_messages (created_at desc);
alter table contact_messages enable row level security;
drop policy if exists cm_insert on contact_messages;
drop policy if exists cm_manage on contact_messages;
-- Anyone may send a message (cannot mark it handled); only editors/admins can read or manage messages.
create policy cm_insert on contact_messages for insert with check (handled = false);
create policy cm_manage on contact_messages for all using (is_editor()) with check (is_editor());

-- ===== Google Search Console / AdSense settings (edited in Admin → Settings) =====
insert into site_settings (key, value) values
('google_site_verification', ''),
('adsense_enabled', 'false')
on conflict (key) do nothing;

-- ===== trust pages (served at /p/<slug>) =====
insert into pages (slug, title, status, seo_title, seo_description, body) values
('about', 'About Us', 'published', 'About JobHub — how we find and verify jobs',
 'JobHub is an independent job information portal for India. Learn about our mission, editorial standards and how every listing is checked against official sources.',
$p$
<p><strong>JobHub is an independent job information portal for job seekers in India.</strong> We collect openings from official sources — government recruitment notifications, public-sector undertakings, and company careers pages — and present them in one consistent, easy-to-read format with a direct link to the official application page.</p>

<h2>Our mission</h2>
<p>Searching for a job in India often means checking dozens of websites, decoding long PDF notifications, and avoiding fake offers that ask for money. We want to make that process faster and safer. Every listing on JobHub answers the same practical questions: who is hiring, who is eligible, what it pays, the important dates, and exactly where to apply.</p>
<p>JobHub is free for job seekers. We are funded by advertising shown on the site, and we never charge candidates to view, save or apply for a job.</p>

<h2>What we publish</h2>
<ul>
<li><strong>Job listings</strong> across government, private, IT, fresher, internship, apprenticeship, remote and international roles, organised into categories and searchable by qualification, location, work mode and salary.</li>
<li><strong>Career resources</strong> — original guides on resumes, interviews, exam preparation and job-search safety, written to help you act on the listings you find here.</li>
</ul>

<h2>How jobs are verified</h2>
<p>Before a listing is published, an editor follows these steps:</p>
<ol>
<li><strong>Source check.</strong> We confirm the opening on the employer’s own website, the official recruitment notification, or the careers page of the organisation. Listings without a traceable official source are not published.</li>
<li><strong>Detail check.</strong> Eligibility, age limits, vacancies, salary and dates are taken from the official notification. Where the notice is ambiguous, we say so rather than guess.</li>
<li><strong>Link check.</strong> The “Apply” button always points to the official application page or notification — never to a third-party form that collects your data or payments.</li>
<li><strong>Verified badge.</strong> The green “Verified” badge appears only after an editor has completed the checks above for that specific listing.</li>
<li><strong>Expiry.</strong> Listings automatically leave our search results once the last date to apply has passed, and their pages are clearly marked as closed.</li>
</ol>

<h2>Editorial standards</h2>
<ul>
<li><strong>Accuracy first.</strong> When an employer changes a date or detail, we update the listing. Each job page has a “Report incorrect or suspicious listing” form, and every report is reviewed by an editor.</li>
<li><strong>No paid placements disguised as jobs.</strong> Advertising is always labelled “Advertisement” and is kept separate from job content and away from Apply buttons.</li>
<li><strong>No fees, ever.</strong> We do not publish listings that require candidates to pay a registration, training or “security” fee to a private party. Official government application fees are shown exactly as stated in the notification.</li>
<li><strong>Original writing.</strong> Our career articles are written by our team for Indian job seekers. We do not copy content from other publishers.</li>
</ul>

<h2>What we are not</h2>
<p>JobHub is not a recruitment agency and is not affiliated with any government body or employer listed on the site. We do not shortlist candidates, conduct exams or interviews, or receive applications. Please read our <a href="/p/disclaimer">Disclaimer</a> for details.</p>

<h2>Contact us</h2>
<p>Spotted an error, have a question, or want to suggest an opening? Use our <a href="/contact">Contact page</a>. A member of the team reads every message.</p>
$p$),

('privacy-policy', 'Privacy Policy', 'published', 'Privacy Policy',
 'How JobHub collects, uses and protects your information, including cookies, Google AdSense advertising, and your choices to opt out of personalised ads.',
$p$
<p><em>Last updated: 11 December 2026</em></p>
<p>This Privacy Policy explains what information JobHub (“we”, “us”, “our”) collects when you use this website, how we use it, and the choices you have. By using the site you agree to the practices described here. This policy is written to meet the requirements of India’s Digital Personal Data Protection Act, 2023 and the Information Technology Act, 2000, and the policies of the advertising partners we work with.</p>

<h2>1. Information we collect</h2>
<h3>Information you give us</h3>
<ul>
<li><strong>Contact form:</strong> your name, email address, the topic you select and your message.</li>
<li><strong>Job alerts / newsletter:</strong> your email address, if you choose to subscribe.</li>
<li><strong>Listing reports:</strong> the reason and optional details you enter when reporting a job listing. Reports are anonymous unless you include personal details in the text.</li>
</ul>
<p>We do not ask for, and you should never send us, your Aadhaar number, PAN, bank details, passwords or exam login credentials.</p>

<h3>Information collected automatically</h3>
<ul>
<li><strong>Usage and device data:</strong> like most websites, our hosting provider and analytics or advertising partners may receive your IP address, browser type, device type, referring page, pages visited and the date and time of your visit.</li>
<li><strong>Page view counts:</strong> we count how many times each job page is viewed to show “popular jobs”. This count is not linked to your identity.</li>
</ul>

<h3>Information stored only on your device</h3>
<p>Saved jobs, recently viewed jobs, recent searches and your light/dark theme choice are stored in your browser’s local storage. This information stays on your device; we do not receive it. You can delete it at any time by clearing your browser’s site data.</p>

<h2>2. How we use your information</h2>
<ul>
<li>To reply to your messages and handle corrections or privacy requests.</li>
<li>To send job alerts you have asked for (you can unsubscribe at any time).</li>
<li>To review reported listings and keep the site accurate and safe.</li>
<li>To understand which content is useful and improve the site.</li>
<li>To show advertising that funds this free service, as described below.</li>
<li>To protect the site against spam, fraud and abuse, and to comply with legal obligations.</li>
</ul>
<p>We do not sell your personal information.</p>

<h2>3. Cookies</h2>
<p>Cookies are small text files placed on your device by websites you visit. We and our partners use cookies and similar technologies (such as local storage and web beacons) to keep the site working, remember your preferences, measure traffic and deliver advertising. You can block or delete cookies in your browser settings; some features may not work as intended if you do.</p>

<h2>4. Advertising and Google AdSense</h2>
<p>We use <strong>Google AdSense</strong>, an advertising service provided by Google LLC, to display ads on this website.</p>
<ul>
<li>Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website and other websites on the internet.</li>
<li>Google’s use of advertising cookies, including the <strong>DoubleClick DART cookie</strong>, enables it and its partners to serve ads to you based on your visits to this site and/or other sites on the internet.</li>
<li>Third-party ad servers or ad networks may use technologies such as cookies, JavaScript or web beacons in the ads that appear on JobHub. These technologies are sent directly to your browser, and these companies automatically receive your IP address when this happens. We have no access to or control over these cookies.</li>
<li>Learn how Google uses information from sites that use its services: <a href="https://policies.google.com/technologies/partner-sites">policies.google.com/technologies/partner-sites</a>. Google’s advertising cookie information: <a href="https://policies.google.com/technologies/ads">policies.google.com/technologies/ads</a>.</li>
</ul>
<h3>Opting out of personalised advertising</h3>
<ul>
<li>You can opt out of personalised advertising from Google by visiting <a href="https://www.google.com/settings/ads">Google Ads Settings</a> (My Ad Center).</li>
<li>You can opt out of some third-party vendors’ use of cookies for personalised advertising by visiting <a href="https://www.aboutads.info/choices/">www.aboutads.info/choices</a>. Users in Europe can visit <a href="https://www.youronlinechoices.eu/">www.youronlinechoices.eu</a>.</li>
<li>If you opt out, you will still see ads, but they will be less relevant to you.</li>
</ul>
<p>Where required by law (for example, for visitors from the European Economic Area, the United Kingdom or Switzerland), a consent message managed through Google’s certified consent tools will ask for your choice before personalised ads are shown.</p>

<h2>5. Third-party links</h2>
<p>Job listings link to official employer and government websites. When you click “Apply” you leave JobHub, and the destination site’s own privacy policy applies. We are not responsible for the privacy practices of other websites.</p>

<h2>6. Service providers and storage</h2>
<p>Our database and website are hosted by reputable cloud providers who process data on our behalf under their own security and confidentiality commitments. Your information may be stored on servers located outside India. We take reasonable technical and organisational measures — including encrypted connections (HTTPS) and access restricted to authorised team members — to protect it.</p>

<h2>7. How long we keep information</h2>
<ul>
<li>Contact messages: up to 24 months, then deleted.</li>
<li>Newsletter emails: until you unsubscribe or ask us to delete them.</li>
<li>Listing reports: as long as the related listing exists.</li>
</ul>

<h2>8. Your rights</h2>
<p>You may ask us to access, correct or delete the personal information we hold about you, withdraw consent (for example, to job alerts), or raise a grievance. Send your request through our <a href="/contact">Contact page</a> and choose “Privacy or data request”. We will respond within 30 days. If you are not satisfied with our response, you may approach the Data Protection Board of India once it is accepting complaints.</p>

<h2>9. Children’s privacy</h2>
<p>JobHub is intended for users aged 18 and over. We do not knowingly collect personal information from children. If you believe a child has sent us personal information, please contact us and we will delete it.</p>

<h2>10. Changes to this policy</h2>
<p>We may update this policy from time to time. The “Last updated” date at the top shows when it was last changed. Significant changes will be highlighted on the site.</p>

<h2>11. Contact</h2>
<p>For any question about this policy, write to us through the <a href="/contact">Contact page</a>.</p>
$p$),

('terms', 'Terms & Conditions', 'published', 'Terms & Conditions',
 'The terms that apply when you use JobHub, including acceptable use, accuracy of listings, third-party links and limitation of liability.',
$p$
<p><em>Last updated: 11 December 2026</em></p>
<p>These Terms &amp; Conditions (“Terms”) govern your use of the JobHub website. By accessing or using the site, you agree to these Terms. If you do not agree, please do not use the site.</p>

<h2>1. About the service</h2>
<p>JobHub is a free job information portal. We publish summaries of job openings and links to official application pages, along with career-related articles. We are not an employer, recruitment agency or placement consultant, and we do not process job applications. See our <a href="/p/disclaimer">Disclaimer</a>.</p>

<h2>2. Eligibility</h2>
<p>You must be at least 18 years old, or have the consent of a parent or guardian, to use the site.</p>

<h2>3. Accuracy of information</h2>
<p>We make reasonable efforts to keep listings accurate and current, and we check them against official sources. However, employers can change or withdraw openings at any time, and errors can occur. <strong>The official notification or employer website is always the final authority.</strong> Before applying, paying any official fee, or travelling for an exam or interview, confirm every detail on the official source.</p>

<h2>4. Acceptable use</h2>
<p>You agree not to:</p>
<ul>
<li>Use the site for any unlawful purpose or in breach of any applicable law;</li>
<li>Submit false, misleading, abusive or spam content through our forms;</li>
<li>Scrape, copy or republish substantial parts of the site’s content without our written permission;</li>
<li>Attempt to access the administration area, interfere with the site’s security, or overload its infrastructure;</li>
<li>Click on advertisements artificially or encourage others to do so.</li>
</ul>

<h2>5. Intellectual property</h2>
<p>The site design, our written summaries and our career articles are owned by JobHub and protected by copyright. Company names, logos and trademarks belong to their respective owners and are used only to identify the employer of a listing. You may share links to our pages and quote short extracts with attribution.</p>

<h2>6. Third-party websites and advertising</h2>
<p>The site contains links to external websites, including employer and government portals, and displays advertising provided by third parties such as Google AdSense. We do not control and are not responsible for the content, products, services or privacy practices of those websites or advertisers. An advertisement does not mean we endorse the advertiser.</p>

<h2>7. Fraud warning</h2>
<p>Genuine employers and government recruiters do not ask candidates to pay a private individual for a job, an interview slot or a guaranteed selection. JobHub will never ask you for money. If anyone contacts you claiming to represent JobHub and asks for payment or personal documents, do not respond, and report it to us and to the National Cyber Crime Reporting Portal (<a href="https://cybercrime.gov.in">cybercrime.gov.in</a>, helpline 1930).</p>

<h2>8. Disclaimer of warranties</h2>
<p>The site and its content are provided “as is” and “as available”, without warranties of any kind, express or implied, including any warranty of accuracy, completeness, fitness for a particular purpose or uninterrupted availability.</p>

<h2>9. Limitation of liability</h2>
<p>To the maximum extent permitted by law, JobHub and its team shall not be liable for any direct, indirect, incidental or consequential loss arising from your use of the site, reliance on any listing, missed deadlines, application outcomes, or dealings with any employer, recruiter or advertiser.</p>

<h2>10. Changes and termination</h2>
<p>We may modify, suspend or discontinue any part of the site at any time, and may update these Terms. Continued use of the site after changes are posted means you accept the revised Terms.</p>

<h2>11. Governing law</h2>
<p>These Terms are governed by the laws of India. Any dispute shall be subject to the exclusive jurisdiction of the competent courts in India.</p>

<h2>12. Contact</h2>
<p>Questions about these Terms can be sent through our <a href="/contact">Contact page</a>.</p>
$p$),

('disclaimer', 'Disclaimer', 'published', 'Disclaimer',
 'JobHub is an independent job information portal, not a recruiter or government body. Read how to use our listings and verify details on official sources.',
$p$
<p><em>Last updated: 11 December 2026</em></p>

<h2>Independent information portal</h2>
<p><strong>JobHub is an independent job information portal. We are not a recruiter, employer, placement agency or government organisation,</strong> and we are not affiliated with, endorsed by or acting on behalf of any company, ministry, department, commission or public-sector body whose openings appear on this site.</p>

<h2>We do not recruit</h2>
<ul>
<li>We do not accept job applications, CVs or application fees.</li>
<li>We do not shortlist candidates, conduct exams or interviews, or issue offer letters, admit cards or results.</li>
<li>We cannot tell you the status of an application. Please contact the recruiting organisation directly using the official details in its notification.</li>
</ul>

<h2>Information accuracy</h2>
<p>Listings are summaries prepared from official notifications and employer websites at the time of publication. Dates, vacancies, eligibility and salaries can change after we publish. Always read the complete official notification and confirm details on the employer’s or recruiting body’s website before applying. Where our summary and the official notification differ, the official notification prevails.</p>

<h2>No guarantee of employment</h2>
<p>Publishing a listing does not guarantee that a vacancy is still open, that you are eligible, or that you will be selected. Career articles on this site are general guidance and not professional, legal or financial advice.</p>

<h2>External links</h2>
<p>“Apply” buttons and other links take you to websites we do not operate. We are not responsible for their content, availability, security or privacy practices.</p>

<h2>Advertisements</h2>
<p>This site is supported by advertising, including ads served by Google AdSense. Ads are labelled “Advertisement”. We do not endorse advertised products or services, and advertisers have no influence over which jobs we publish.</p>

<h2>Beware of job fraud</h2>
<p>JobHub never charges money and never contacts candidates offering jobs. Be cautious of anyone who asks for payment, bank details or OTPs in exchange for a job. Report fraud at <a href="https://cybercrime.gov.in">cybercrime.gov.in</a> or call 1930, and let us know through our <a href="/contact">Contact page</a> if you find a suspicious listing on our site.</p>

<h2>Trademarks</h2>
<p>All company names, logos and trademarks are the property of their respective owners and are used only to identify the organisation offering a job.</p>
$p$)
on conflict (slug) do nothing;

-- ===== launch articles (Career resources at /articles) =====
insert into articles (slug, title, tag, status, excerpt, seo_title, seo_description, created_at, updated_at, body) values
('how-to-spot-fake-job-offers', 'How to Spot a Fake Job Offer: 10 Warning Signs Every Job Seeker in India Should Know', 'Job safety', 'published',
 'Fake recruiters target freshers and government-job aspirants with fees, fake offer letters and “guaranteed selection”. Here are the warning signs and what to do if you are targeted.',
 'How to spot a fake job offer in India — 10 warning signs',
 'Learn the 10 most common signs of job fraud in India, how to verify a recruiter, and where to report fake job offers safely.',
 now() - interval '9 days', now() - interval '9 days',
$a$
<p>Job fraud is one of the most common online scams in India, and it targets people when they are most hopeful: freshers waiting for their first offer, candidates preparing for government exams, and anyone looking for work-from-home income. The good news is that almost every fake offer follows the same pattern. Once you know the signs, they are easy to spot.</p>

<h2>1. You are asked to pay money</h2>
<p>This is the clearest sign of all. Genuine private employers do not charge for interviews, training kits, laptops, “security deposits” or offer letters. Government recruitment bodies charge only the official application fee stated in their notification, paid through their own portal — never to a person over UPI or bank transfer.</p>

<h2>2. The offer arrives without an interview</h2>
<p>Real employers want to know who they are hiring. If you receive an appointment letter for a job you never interviewed for — or after a five-minute chat on WhatsApp — be very careful.</p>

<h2>3. “Guaranteed selection” or “backdoor entry”</h2>
<p>No one can guarantee a government job outside the published selection process. Anyone offering a seat in exchange for money is either cheating you or asking you to break the law.</p>

<h2>4. The email address is a free account</h2>
<p>Large companies recruit from their own domain (for example, <em>name@company.com</em>). An offer from a Gmail, Yahoo or Outlook address claiming to be from a well-known company deserves a second look. Also check for lookalike domains with an extra letter or hyphen.</p>

<h2>5. The salary is far above the market rate</h2>
<p>“Earn ₹50,000 a week typing from home” is not a real job. If the pay seems too good for the work described, it almost certainly is.</p>

<h2>6. Pressure to decide immediately</h2>
<p>Scammers create urgency: “only two seats left”, “pay within one hour to confirm”. Real employers give you time to read an offer and ask questions.</p>

<h2>7. Requests for sensitive information too early</h2>
<p>You may need to share documents after you are selected, through the employer’s official onboarding process. You should never be asked for your bank password, card PIN or an OTP — by anyone, at any stage.</p>

<h2>8. Poorly written, vague job descriptions</h2>
<p>Fake listings often have spelling errors, no clear responsibilities, no company address and no named contact person.</p>

<h2>9. Tasks that involve your own money</h2>
<p>“Like videos, rate hotels, complete tasks and earn” schemes start by paying small amounts, then ask you to “invest” to unlock bigger tasks. This is a well-known fraud pattern, not a job.</p>

<h2>10. The opening is not on the official website</h2>
<p>This is the simplest test. Go to the company’s careers page or the recruiting body’s official website yourself — do not use a link sent to you — and check whether the opening exists.</p>

<h2>How to verify a job before applying</h2>
<ul>
<li>Find the official website independently through a search engine and check its careers or recruitment section.</li>
<li>For government jobs, download the notification from the official site and confirm the advertisement number and dates.</li>
<li>Look up the recruiter on a professional network and check that they actually work for the company.</li>
<li>Call the company’s published phone number (not the number in the message) and ask.</li>
</ul>
<p>On JobHub, the Apply button on every listing goes to the official application page, and the “Verified” badge appears only after our editors have confirmed the opening with the official source.</p>

<h2>What to do if you have been targeted</h2>
<ol>
<li>Stop all communication and do not send any more money.</li>
<li>Take screenshots of messages, payment receipts and profiles.</li>
<li>Report it on the National Cyber Crime Reporting Portal at <a href="https://cybercrime.gov.in">cybercrime.gov.in</a> or call the helpline <strong>1930</strong> as soon as possible — quick reporting improves the chance of freezing the money.</li>
<li>Inform your bank to block further transactions.</li>
<li>If you found the listing on JobHub, use the “Report” option on the job page so we can remove it.</li>
</ol>
<p>Remember: you should never have to pay to get a job. Keeping that one rule in mind will protect you from most job scams.</p>
$a$),

('resume-tips-for-freshers', 'Resume Tips for Freshers: How to Write a One-Page Resume That Gets Shortlisted', 'Resume', 'published',
 'No work experience? No problem. A clear structure, strong projects and the right keywords can get a fresher’s resume past screening. Here is a section-by-section guide.',
 'Fresher resume tips — write a one-page resume that gets shortlisted',
 'A practical, section-by-section guide to writing a fresher resume in India: format, projects, skills, keywords and common mistakes to avoid.',
 now() - interval '8 days', now() - interval '8 days',
$a$
<p>Recruiters often spend less than a minute on a first look at a resume. For a fresher, that minute has to show three things: what you studied, what you can do, and proof that you have actually done it. You do not need work experience for that — you need a well-organised page.</p>

<h2>Keep it to one page</h2>
<p>A fresher resume should fit on a single page. Use a clean, simple layout with one font, clear headings and enough white space. Avoid photos, tables made of images, graphics and fancy columns — many companies use applicant tracking systems (ATS) that cannot read them properly. Save and send it as a PDF unless the employer asks for another format.</p>

<h2>The right order of sections</h2>
<ol>
<li><strong>Header:</strong> your name, phone number, a professional email address, city, and links to your LinkedIn and (for technical roles) GitHub or portfolio. Date of birth, religion and marital status are not needed.</li>
<li><strong>Summary (2–3 lines):</strong> who you are and what role you want. Example: “Computer Science graduate (2026) with hands-on experience building Java and Spring Boot web applications. Looking for a backend developer role.”</li>
<li><strong>Education:</strong> degree, college, year and score. Add Class 12 and Class 10 briefly.</li>
<li><strong>Skills:</strong> grouped and honest — for example, Languages, Tools, and Soft skills.</li>
<li><strong>Projects:</strong> your most important section as a fresher.</li>
<li><strong>Internships, training and certifications.</strong></li>
<li><strong>Achievements and activities:</strong> competitions, leadership roles, volunteering.</li>
</ol>

<h2>Write projects like work experience</h2>
<p>For each project, write two or three bullet points that describe the problem, what you built, and the result. Start each bullet with an action verb and include numbers wherever you can.</p>
<ul>
<li>Weak: “Made a library management system.”</li>
<li>Strong: “Built a library management web app in Java and MySQL for 500+ book records, with search, issue/return tracking and overdue alerts.”</li>
</ul>
<p>Add a link to the code or a live demo. A recruiter who can see your work trusts your skills list much more.</p>

<h2>Match the job description</h2>
<p>Read the job listing carefully and note the skills and tools it mentions. If you genuinely have those skills, use the same words in your resume. This helps both ATS software and human recruiters see the match quickly. Do not copy the description or add skills you cannot discuss in an interview — you will be asked about them.</p>

<h2>Common mistakes to avoid</h2>
<ul>
<li>Spelling and grammar errors — ask someone to proofread.</li>
<li>Listing every software you have ever opened. Fewer, stronger skills are better.</li>
<li>Generic objectives like “to work in a reputed organisation”.</li>
<li>Unprofessional email addresses.</li>
<li>Using the same resume for every application. Small changes for each role make a real difference.</li>
</ul>

<h2>A quick checklist before you send</h2>
<ul>
<li>Fits on one page and opens correctly as a PDF.</li>
<li>File name is clear, such as <em>Firstname-Lastname-Resume.pdf</em>.</li>
<li>Phone number and email are correct.</li>
<li>Every link works.</li>
<li>Skills and projects reflect the job you are applying for.</li>
</ul>
<p>Once your resume is ready, browse our <a href="/category/fresher-jobs">fresher jobs</a> and apply through the official links on each listing.</p>
$a$),

('government-exam-preparation-study-plan', 'How to Prepare for Government Job Exams While Working or Studying: A Practical Study Plan', 'Exam preparation', 'published',
 'You do not need 10 free hours a day to crack a government exam. A realistic weekly plan, the official syllabus and regular mock tests matter more. Here is how to build one.',
 'Government exam preparation study plan for working candidates',
 'Build a realistic government exam study plan in India: understanding the syllabus, daily schedule, previous papers, mock tests and revision strategy.',
 now() - interval '7 days', now() - interval '7 days',
$a$
<p>Lakhs of candidates apply for government jobs every year through bodies such as the UPSC, SSC, IBPS, railway recruitment boards and state public service commissions. Many of them are also studying in college or working full time. The candidates who succeed are rarely the ones who study the most hours — they are the ones who study the right things consistently.</p>

<h2>Step 1: Start with the official notification and syllabus</h2>
<p>Download the latest notification from the official website of the recruiting body. Note the eligibility conditions, exam stages, subjects, number of questions, marks, negative marking and time limits. Print the syllabus and keep it on your desk — it is the boundary of what you need to study.</p>

<h2>Step 2: Solve previous years’ papers first</h2>
<p>Before buying a stack of books, solve one or two previous papers. This shows you the level of difficulty, which topics repeat, and where you stand today. Many recruitment bodies publish past papers or answer keys on their websites.</p>

<h2>Step 3: Build a weekly plan you can actually keep</h2>
<p>If you can study for about two hours on weekdays and longer on weekends, a plan could look like this:</p>
<table>
<thead><tr><th>Day</th><th>Focus</th></tr></thead>
<tbody>
<tr><td>Monday &amp; Thursday</td><td>Quantitative aptitude — one topic, concept plus practice questions</td></tr>
<tr><td>Tuesday &amp; Friday</td><td>Reasoning — one topic, timed practice</td></tr>
<tr><td>Wednesday</td><td>English or regional language — grammar and reading</td></tr>
<tr><td>Daily (20 minutes)</td><td>Current affairs and general awareness</td></tr>
<tr><td>Saturday</td><td>Full-length mock test and analysis</td></tr>
<tr><td>Sunday</td><td>Revise weak areas and the week’s notes</td></tr>
</tbody>
</table>
<p>Adjust the subjects to match your exam. The key is that every subject gets regular time, and you test yourself every week.</p>

<h2>Step 4: Take mock tests seriously</h2>
<p>A mock test is only useful if you analyse it. After each test, spend as much time reviewing as you spent writing it. Sort your mistakes into three groups: concepts you did not know, silly errors, and questions you ran out of time for. Each group needs a different fix — study, slow down, or practise speed.</p>

<h2>Step 5: Make short revision notes</h2>
<p>Keep a small notebook or digital file with formulas, shortcuts, important facts and errors you repeat. In the last month before the exam, revise these notes instead of starting new topics.</p>

<h2>Making it work alongside a job or college</h2>
<ul>
<li><strong>Use small time blocks.</strong> Commutes and lunch breaks are good for current affairs and vocabulary.</li>
<li><strong>Protect one fixed slot daily.</strong> Even 90 minutes at the same time every day builds a habit.</li>
<li><strong>Limit your resources.</strong> One good book per subject plus a test series is enough. Too many sources slow you down.</li>
<li><strong>Look after your health.</strong> Sleep and exercise improve concentration more than an extra late-night hour.</li>
</ul>

<h2>Do not miss the application deadline</h2>
<p>Preparation is wasted if you miss the form. Track notification dates, last dates to apply and fee payment deadlines, and keep scanned copies of your photograph, signature and certificates ready in the formats specified. Our <a href="/category/government-jobs">government jobs</a> section lists important dates for each notification with a link to the official website — always confirm the details there before applying.</p>
$a$),

('common-interview-questions-and-answers', 'Common Interview Questions and How to Answer Them (With Sample Answers)', 'Interviews', 'published',
 '“Tell me about yourself”, “Why should we hire you?”, “What are your weaknesses?” — learn what interviewers are really asking and how to structure strong, honest answers.',
 'Common interview questions and sample answers for freshers',
 'How to answer the most common job interview questions in India, with structures and sample answers for freshers and early-career candidates.',
 now() - interval '6 days', now() - interval '6 days',
$a$
<p>Most interviews, whether for a private company or a public-sector organisation, include a handful of predictable questions. Preparing for them does not mean memorising scripts. It means understanding what the interviewer wants to learn and having a few true, specific examples ready.</p>

<h2>“Tell me about yourself.”</h2>
<p><strong>What they want:</strong> a short, relevant introduction — not your life story.</p>
<p><strong>Structure:</strong> present (who you are now), past (what brought you here), future (why this role).</p>
<blockquote>“I recently completed my B.Com from Pune University. During my final year I interned for three months with a CA firm, where I handled GST reconciliations for small clients and learned Tally and Excel in depth. I enjoy work that needs accuracy, which is why I am applying for this accounts assistant role.”</blockquote>

<h2>“Why do you want to work here?”</h2>
<p><strong>What they want:</strong> proof that you researched the company and that you are not applying randomly.</p>
<p>Mention one or two specific things — a product, the kind of clients, a training programme, or the organisation’s role in public service — and connect them to your goals. Generic praise such as “it is a reputed company” does not help.</p>

<h2>“What are your strengths?”</h2>
<p>Choose two strengths that matter for the job, and support each with a short example. “I am a quick learner” is weak on its own; “I learned basic SQL in two weeks to automate a weekly report during my internship” is convincing.</p>

<h2>“What is your biggest weakness?”</h2>
<p><strong>What they want:</strong> self-awareness and evidence that you are improving.</p>
<p>Pick a real but manageable weakness and explain what you are doing about it.</p>
<blockquote>“I used to hesitate to speak in group discussions. Over the last year I joined my college’s debate club and volunteered to present our project reviews, and I am now much more comfortable.”</blockquote>
<p>Avoid disguised boasts such as “I work too hard”.</p>

<h2>“Describe a challenge you faced and how you handled it.”</h2>
<p>Use the <strong>STAR</strong> method: Situation, Task, Action, Result. Keep the situation brief and spend most of the answer on what <em>you</em> did and what happened as a result.</p>

<h2>“Where do you see yourself in five years?”</h2>
<p>Show ambition that fits the organisation: building expertise, taking on more responsibility, perhaps leading a small team. You do not need an exact job title.</p>

<h2>“Why should we hire you?”</h2>
<p>Summarise the match in three points: a skill they need, evidence that you have it, and your attitude. This is your closing argument — keep it confident and brief.</p>

<h2>“Do you have any questions for us?”</h2>
<p>Always ask one or two. Good options include: “What does a typical day look like in this role?”, “How is performance measured in the first six months?”, or “What training is provided for new joiners?” Questions about salary are better saved for HR discussions unless the interviewer raises them.</p>

<h2>Final preparation tips</h2>
<ul>
<li>Re-read the job description and your own resume — interviewers often ask about anything you have listed.</li>
<li>Practise answers aloud, ideally with a friend, but keep them natural.</li>
<li>For online interviews, test your camera, microphone and internet connection beforehand and choose a quiet, well-lit spot.</li>
<li>Carry or keep ready copies of your resume, certificates and ID as requested.</li>
<li>Be honest. If you do not know an answer, say so and explain how you would find out.</li>
</ul>
$a$),

('how-to-read-a-government-job-notification', 'How to Read a Government Job Notification Without Missing Important Details', 'Government jobs', 'published',
 'Recruitment notifications can run to 30+ pages. This guide explains each section — eligibility, age relaxation, reservation, fees, selection process and dates — so you know exactly what to check.',
 'How to read a government job notification — section-by-section guide',
 'Understand every part of an Indian government recruitment notification: eligibility, age limits and relaxation, vacancies, application fee, selection process and important dates.',
 now() - interval '5 days', now() - interval '5 days',
$a$
<p>Every government recruitment begins with an official notification, usually published as a PDF on the recruiting organisation’s website and, for many central posts, in the Employment News. It is a legal document: your application can be rejected if you miss a condition hidden on page 18. Here is how to read one methodically.</p>

<h2>1. Advertisement number and name of post</h2>
<p>Note the advertisement or notice number and the exact post name and code. You will need them when filling the form and when checking later updates, corrigenda and results.</p>

<h2>2. Important dates</h2>
<p>Find the start and last date of online application, the last date for fee payment (sometimes different), the correction window if any, and the tentative exam date. Write these in your calendar immediately. Do not wait for the last day — official portals often slow down near deadlines.</p>

<h2>3. Vacancies and reservation</h2>
<p>The vacancy table usually breaks posts down by category (such as UR, EWS, OBC, SC, ST) and may show posts reserved for persons with benchmark disabilities and ex-servicemen. Check the vacancies available for your category and, for state posts, whether there is a domicile requirement.</p>

<h2>4. Educational qualification</h2>
<p>Read the exact wording. Does it require a specific degree, a minimum percentage, or a qualification from a recognised university? Note the cut-off date by which you must hold the qualification — final-year students are sometimes eligible and sometimes not, depending on this date.</p>

<h2>5. Age limit and relaxation</h2>
<p>Age is calculated on a specific date mentioned in the notification, not the date you apply. Calculate your age on that exact date. Then check the age relaxation section, which typically lists extra years allowed for certain categories. Relaxation rules differ between recruitments, so always use the figures in the notification you are reading.</p>

<h2>6. Application fee</h2>
<p>Note the fee for your category, any exemptions, and the accepted payment methods. Pay only through the official portal or the payment channels named in the notification. Keep the payment receipt.</p>

<h2>7. Selection process and exam pattern</h2>
<p>This section explains the stages — for example, a written test, skill test, physical test, interview and document verification — along with the marks, duration and any negative marking. It tells you what to prepare for and in what order.</p>

<h2>8. How to apply</h2>
<p>Follow the steps exactly as written: registration, form filling, uploading photograph and signature in the specified size and format, fee payment, and final submission. Many portals let you save a draft — review everything before final submission because corrections may not be allowed later.</p>

<h2>9. Documents and certificates</h2>
<p>Note which certificates you need and in what format, especially caste, EWS, disability or domicile certificates, which may need to be issued after a particular date or in a prescribed format.</p>

<h2>10. General instructions and corrigenda</h2>
<p>The general instructions section contains rules about multiple applications, photo requirements, exam centres and disqualification. Recruiting bodies sometimes publish a corrigendum (correction) or addendum after the original notice — check the official website regularly until the process is over.</p>

<h2>A short checklist</h2>
<ul>
<li>I meet the qualification by the cut-off date.</li>
<li>My age on the specified date is within the limit (with any relaxation I am entitled to).</li>
<li>I have the required certificates in the correct format.</li>
<li>I know the last date for application and for fee payment.</li>
<li>I have saved the notification PDF, my registration number and my submitted form.</li>
</ul>
<p>Each listing in our <a href="/category/government-jobs">government jobs</a> section summarises these details and links to the official notification, so you can check the original document before you apply.</p>
$a$),

('remote-job-search-guide', 'How to Find Genuine Work-From-Home Jobs in India (and Avoid Remote Job Scams)', 'Remote work', 'published',
 'Remote work is real, but so are “earn from home” scams. Learn which roles are commonly remote, where to look, how to stand out, and how to verify a remote employer.',
 'How to find genuine work-from-home jobs in India',
 'A practical guide to finding legitimate remote and work-from-home jobs in India: in-demand roles, building a remote-ready profile, applications and avoiding scams.',
 now() - interval '4 days', now() - interval '4 days',
$a$
<p>Work-from-home jobs became mainstream in India after 2020, and many companies continue to hire for fully remote or hybrid roles. At the same time, “earn from home” has become one of the most common hooks for online fraud. This guide helps you find the real opportunities and recognise the fake ones.</p>

<h2>Roles that are commonly remote</h2>
<ul>
<li><strong>Technology:</strong> software development, testing, data analysis, technical support, cloud and DevOps roles.</li>
<li><strong>Customer support:</strong> chat and email support, and some voice processes with a home set-up.</li>
<li><strong>Content and design:</strong> writing, editing, translation, graphic design, video editing and social media management.</li>
<li><strong>Business support:</strong> recruitment coordination, bookkeeping, virtual assistance and online tutoring.</li>
<li><strong>Sales and marketing:</strong> inside sales, digital marketing and SEO.</li>
</ul>
<p>Most genuine remote roles still require a clear skill. If an offer says “no skills needed, earn lakhs”, treat it with suspicion.</p>

<h2>Make your profile remote-ready</h2>
<p>Remote employers cannot see you working, so they look for evidence that you can deliver independently.</p>
<ul>
<li>Show finished work: a portfolio, GitHub repositories, writing samples or case studies.</li>
<li>Mention tools used in remote teams that you know, such as video calling, shared documents, project trackers and team chat apps.</li>
<li>Highlight communication skills — clear written English or the language of the role matters more when most conversation is in text.</li>
<li>Describe your set-up honestly if asked: a reliable laptop, stable internet and a quiet place to work.</li>
</ul>

<h2>Applying effectively</h2>
<ul>
<li>Tailor each application to the role; remote openings receive many generic applications, so a specific one stands out.</li>
<li>Check whether “remote” means anywhere in India, a specific state or city, or hybrid with some office days.</li>
<li>Confirm the working hours and time zone, especially for roles with international clients.</li>
<li>Expect online assessments or trial tasks. A short, unpaid test is normal; weeks of unpaid “training work” is not.</li>
</ul>
<p>Our <a href="/category/work-from-home-jobs">work-from-home jobs</a> section lists remote and hybrid openings with links to the official employer pages.</p>

<h2>Red flags specific to remote job scams</h2>
<ul>
<li>You are asked to pay for registration, a starter kit, software or “ID activation”.</li>
<li>The job is “liking”, “rating” or “reviewing” content for money, then asks you to deposit funds to continue.</li>
<li>All communication happens only on WhatsApp or Telegram, with no company email or website.</li>
<li>You are asked to receive money into your bank account and transfer it onwards — this can make you part of a money-laundering chain.</li>
<li>Data-entry or form-filling work that requires a deposit and threatens “penalties” for errors.</li>
</ul>

<h2>Verify the employer</h2>
<ol>
<li>Check that the company has a real website with a careers page listing the role.</li>
<li>Search for the company’s registration details and independent reviews.</li>
<li>Confirm the recruiter’s identity on a professional network and through the company’s official contact details.</li>
<li>Read the offer letter carefully: genuine offers state the employer’s name, address, role, compensation and terms.</li>
</ol>
<p>If something feels wrong, stop and report it on <a href="https://cybercrime.gov.in">cybercrime.gov.in</a> or call 1930. A genuine remote employer will never ask you to pay to start working.</p>
$a$)
on conflict (slug) do nothing;
