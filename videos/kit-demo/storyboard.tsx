import { acme as brand } from '../../brands/acme'
import { asShot } from '../../kit/capture'
import { BrowserSteps } from '../../kit/scenes/BrowserSteps'
import { PhoneSteps } from '../../kit/scenes/PhoneSteps'
import { Checklist } from '../../kit/scenes/Checklist'
import { EndCard } from '../../kit/scenes/EndCard'
import { stepsSeconds } from '../../kit/scenes/steps'
import { Em, TitleCard } from '../../kit/scenes/TitleCard'
import { defineVideo } from '../../kit/storyboard'
import newTask from '../../public/videos/kit-demo/screens/new-task.json'
import phoneNewTask from '../../public/videos/kit-demo/screens/phone-new-task.json'
import phoneTasks from '../../public/videos/kit-demo/screens/phone-tasks.json'
import saved from '../../public/videos/kit-demo/screens/saved.json'
import tasks from '../../public/videos/kit-demo/screens/tasks.json'

// Kit demo on a neutral brand: captured screens (npm run capture -- kit-demo) played as steps.
// No audio yet: `npm run tts -- kit-demo` would add it, and the scenes would stretch to fit.
const steps = [
  { shot: asShot(tasks), secs: 3.2, click: 'newTask', caption: { step: 'Step 1', title: 'Click New task', body: 'It sits at the top right of Today.' } },
  { shot: asShot(newTask), secs: 3.6, click: 'save', highlight: ['title'], zoom: 'title', caption: { step: 'Step 2', title: 'Name it and save', body: 'Type what needs doing, then click Save.' } },
  { shot: asShot(saved), secs: 3.0, highlight: ['row'], caption: { step: 'Done', title: 'It\'s on your list', body: 'New tasks go to the top.' } },
]

const pTasks = asShot(phoneTasks)
const pNew = asShot(phoneNewTask)
const phoneSteps = [
  { image: pTasks.image, secs: 2.8, tap: pTasks.targets.newTask, zoom: true, caption: { step: 'On your phone', title: 'Tap New task', body: 'Same button, top of Today.' } },
  { image: pNew.image, secs: 2.8, tap: pNew.targets.save, caption: { step: 'On your phone', title: 'Save it', body: 'Your task syncs everywhere.' } },
]

export default defineVideo({
  id: 'kit-demo',
  title: 'Adding a task in Acme',
  brand,
  scenes: [
    {
      id: 'intro',
      minSecs: 2.6,
      el: <TitleCard logo={brand.logos.wordmark} logoWidth={300} line={<>Add a task in <Em>ten seconds</Em></>} />,
      say: [{ id: 'intro', at: 0.4, text: 'Here is how to add a task in Acme.' }],
    },
    {
      id: 'need',
      minSecs: 3.6,
      chapter: 'Before you start',
      el: <Checklist title="What you need" items={[{ icon: 'users', text: 'An Acme account' }, { icon: 'smartphone', text: 'Any browser', note: 'or the mobile app' }]} />,
      say: [{ id: 'need', at: 0.4, text: 'All you need is an Acme account.' }],
    },
    {
      id: 'add',
      minSecs: stepsSeconds(steps),
      chapter: 'Add a task',
      el: <BrowserSteps steps={steps} title="Today · Acme Tasks" layout="right" />,
      say: [
        { id: 'add-open', at: 0.3, text: 'Click New task.' },
        { id: 'add-save', at: 3.4, text: 'Type what needs doing, and save it.' },
      ],
    },
    {
      id: 'phone',
      minSecs: stepsSeconds(phoneSteps),
      chapter: 'On the go',
      el: <PhoneSteps steps={phoneSteps} screenW={pTasks.width} screenH={pTasks.height} />,
    },
    {
      id: 'outro',
      minSecs: 3,
      el: <EndCard line="That's all there is to it." logo={brand.logos.wordmark} logoWidth={240} />,
    },
  ],
})
