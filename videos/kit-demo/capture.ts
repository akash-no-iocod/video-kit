import { pathToFileURL } from 'node:url'
import { defineCapture } from '../../kit/capture'

// Demo: the sample app in ./app, opened from disk. A real video uses the app's URL, e.g.
// baseUrl: 'http://localhost:5002' with `login: true`.
export default defineCapture({
  baseUrl: pathToFileURL(`${import.meta.dirname}/app/`).toString(),
  replace: [
    { find: '\\+1 \\(\\d{3}\\) \\d{3}-\\d{4}', with: '+1 (555) 010-0199' }, // phone numbers
    { find: '[\\w.]+@[\\w.]+', with: 'alex@acme.example' }, // emails
  ],
  steps: [
    { goto: 'index.html' },
    { wait: 'text=Today' },
    { shot: 'tasks', targets: { newTask: '#new-task' } },
    { click: '#new-task' },
    { fill: ['#task-title', 'Call the new supplier'] },
    { shot: 'new-task', targets: { title: '#task-title', save: '#save-task' } },
    { click: '#save-task' },
    { shot: 'saved', targets: { row: '#new-row' } },
    // The same page at phone size, for <PhoneSteps>.
    { resize: [390, 760] },
    { goto: 'index.html' },
    { shot: 'phone-tasks', targets: { newTask: '#new-task' } },
    { click: '#new-task' },
    { fill: ['#task-title', 'Call the new supplier'] },
    { shot: 'phone-new-task', targets: { save: '#save-task' } },
  ],
})
