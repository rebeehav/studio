# **App Name**: Smart To-Do

## Core Features:

- User Authentication: Secure user registration and login via email and password, with password reset functionality.
- Task Management: Create, view, edit, and delete tasks with mandatory fields: title, description, due date/time, priority, and category. Includes bulk delete for completed tasks.
- Task Views: Different views for tasks: all tasks, today's tasks, overdue tasks, and completed tasks.
- Sorting and Filtering: Sort tasks by due date, priority, or creation date. Filter tasks by status, category, or priority.
- Real-time Updates and Offline Support: Enable real-time updates using Firestore listeners. Support offline task creation and editing with auto-sync when connectivity is restored.
- Notifications: Send due date reminders and overdue task alerts via Firebase Cloud Functions and FCM. Provide in-app notifications.
- AI-Enabled Analysis Report: Generate on-demand AI-driven productivity insights from user task data, providing natural language reports including overdue task trends, work vs personal task distribution, and peak productivity days, using a tool to decide if information is pertinent or not.

## Style Guidelines:

- Primary color: Deep Indigo (#3F51B5) to evoke a sense of focus and productivity.
- Background color: Light Gray (#F5F5F5), nearly desaturated indigo to provide a clean and calming backdrop.
- Accent color: Amber (#FFC107), a vivid complement to the primary color, for highlighting key actions.
- Body and headline font: 'Inter' sans-serif for a modern and neutral look suitable for both headlines and body text
- Use simple, clean icons to represent task categories and actions. The icons will all be of a single weight and stroke.
- Responsive layout with clear visual hierarchy. Prioritize task lists and key actions on all screen sizes.
- Subtle animations for task transitions and loading states to improve user experience without being distracting.