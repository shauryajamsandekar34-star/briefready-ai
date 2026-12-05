# BriefReady AI

Build a modern AI-powered SaaS web application called BriefReady.

Add Developers name: Shaurya Jamsandekar 

Product Overview



BriefReady helps freelancers, developers, designers, agencies, and small teams convert unclear client project requests into structured project briefs.



The core idea:

Users paste a raw client request, and the AI analyses it without making assumptions. It separates confirmed information from unclear statements and missing details, then generates an editable project brief and clarification questions.



The AI must never present assumptions as facts.



---



Design Requirements



Create a premium AI SaaS interface.



Style:



- Dark futuristic theme

- Glassmorphism cards

- Professional enterprise look

- AI productivity tool aesthetic

- Smooth animations

- Responsive design



Colour palette:



- Dark navy/black background

- Purple and blue gradient accents

- White typography

- Soft glowing UI elements



Use:



- React

- TypeScript

- Tailwind CSS

- Shadcn UI components

- Lucide icons



---



User Flow



Landing Page



Create a landing page with:



Hero section:

Title:

"Transform vague client requests into clear project briefs."



Subtitle:

"BriefReady uses AI to identify confirmed requirements, unclear details, and missing information before development begins."



Buttons:



- Try BriefReady

- View Demo



Sections:



- How it works

- Features

- Benefits

- Responsible AI approach



---



Main Application Workflow



Step 1: Input



Create a project analysis page.



Users can paste a client request into a large text area.



Example input:



"Build a modern website quickly."



Button:

"Generate Brief"



---



Step 2: AI Analysis



Integrate an AI model using Gemini API.



Use environment variable:



GEMINI_API_KEY="AQ.Ab8RN6J_jZxNl8pKg8UwAzM3LbeoMCejgSaccqett-PvkOnDzA"



Do not expose API keys in frontend code.



Create a backend/server function to handle AI requests securely.



---



AI System Instruction



Use the following AI behaviour:



"You are an expert project requirement analyst.



Analyze the client's project request.



Your goal is to identify only information explicitly provided by the client.



Never invent missing requirements.



Categorize information into:



1. Confirmed Requirements:

   Information directly mentioned by the client.

   Include the exact phrase from the original request.

2. Unclear Requirements:

   Information mentioned but requiring clarification.

   Include the original phrase and explain why it is unclear.

3. Missing Information:

   Important project details that were not provided.



Identify vague terms such as:



- modern

- simple

- quickly

- professional

- user-friendly

- affordable



Generate:



1. Original Client Request

2. Project Summary

3. Confirmed Requirements

4. Unclear Requirements

5. Missing Information

6. Deliverables Checklist

7. Client Clarification Questions



All unresolved information must be marked:

'To be confirmed.'"



---



Output Dashboard



Create a beautiful analysis dashboard.



Sections:



Original Request



Display the exact user input.



Requirement Analysis



Three cards:



Green:

Confirmed



Yellow:

Needs Clarification



Red:

Missing



Each item should include:



- Requirement

- Status

- Explanation

- Source phrase (where applicable)



---



Requirement Completeness Score



Add an AI-generated percentage score.



Example:



"Project completeness: 65%"



Explain factors reducing completeness.



---



Generated Project Brief



Generate an editable document.



Include:



Project Overview:

Based only on confirmed details.



Scope:

Confirmed deliverables only.



Features:

Confirmed features only.



Constraints:

Known limitations.



Unknown fields:

Show as "To be confirmed."



---



Deliverables Checklist



Create an interactive checklist.



Example:



☑ Build portfolio website

☐ Confirm number of pages

☐ Confirm deadline

☐ Confirm content provider



Users should be able to mark items complete.



---



Client Questions Generator



Generate short professional questions.



Example:



"What is the expected delivery timeline?"



"Do you have any reference websites for the desired design style?"



Add:

Copy Questions button.



---



Editing Features



Users should be able to:



- Edit generated brief

- Add notes

- Modify sections

- Copy final brief

- Copy client questions



Optional:



- Export PDF



---



Demo Features



Add sample project requests:



1. Website Development

2. Mobile Application

3. AI Product Development

4. Marketing Campaign



Allow users to load examples instantly.



---



Data Handling



For MVP:



- No mandatory login

- No permanent storage required

- Use local browser storage if needed



Future support:



- User accounts

- Saved projects

- Team collaboration



---



Responsible AI Requirements



Include a section explaining:



- AI does not assume missing requirements

- Users review AI-generated content

- Client information should remain private

- API keys must be securely stored

- Human approval is required before finalizing briefs



---



Technical Requirements



Create a production-ready MVP structure.



Include:



Frontend:

React + TypeScript



UI:

Tailwind CSS + Shadcn UI



AI:

Gemini API integration



Backend:

Secure server-side API calls



Deployment:

Optimized for Lovable deployment



Code should be clean, modular, and documented.



---



Hackathon Focus



Prioritize:



1. Accurate requirement extraction

2. Clear separation between facts and assumptions

3. Excellent user experience

4. Professional AI SaaS design

5. Reliable end-to-end workflow



The final product should feel like an AI assistant for professional project managers and freelancers.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f5c0623f-0f8a-4523-af9b-74cd54b6a348).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
