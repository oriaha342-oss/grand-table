import { useEffect } from 'react';
import { LazyMotion, domAnimation } from 'framer-motion';
import { AppProvider, useApp } from './state/AppContext.jsx';
import { currentEntry } from './state/reducer.js';
import { recorder } from './research/recorder.js';
import { SCREEN_NAMES } from './data/screenNames.js';
import PhoneFrame from './components/PhoneFrame.jsx';
import ScreenTransition from './components/ScreenTransition.jsx';
import LiveRegion from './components/LiveRegion.jsx';
import Home from './screens/Home.jsx';
import Branch from './screens/Branch.jsx';
import Member from './screens/Member.jsx';
import Club from './screens/Club.jsx';
import Table from './screens/Table.jsx';
import Dishes from './screens/Dishes.jsx';
import Summary from './screens/Summary.jsx';
import Confirm from './screens/Confirm.jsx';
import Waiting from './screens/Waiting.jsx';
import Status from './screens/Status.jsx';
import Results from './screens/Results.jsx';

const SCREENS = { home: Home, branch: Branch, club: Club, member: Member, table: Table, dishes: Dishes, summary: Summary, confirm: Confirm, waiting: Waiting, status: Status, results: Results };

function Stage() {
  const { state } = useApp();
  const entry = currentEntry(state);
  const Screen = SCREENS[entry.screen];
  useEffect(() => {
    document.title = `${SCREEN_NAMES[entry.screen] ?? 'תוצאות'} · גרנד טייבל · פרוטוטייפ אקדמי`;
  }, [entry.screen]);
  return (
    <PhoneFrame onClickCapture={() => recorder.click(entry.screen)}>
      <ScreenTransition id={entry.id} kind={state.transition.kind}>
        <Screen edit={entry.edit} focus={entry.focus} />
      </ScreenTransition>
      <LiveRegion announcement={state.announcement} />
    </PhoneFrame>
  );
}

export default function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <AppProvider>
        <Stage />
      </AppProvider>
    </LazyMotion>
  );
}
