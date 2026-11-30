import { useState, type ReactNode } from 'react';

type Screen = 'chat' | 'detail' | 'calendar';
type IconName =
  | 'arrow-left'
  | 'calendar'
  | 'check'
  | 'chevron-left'
  | 'chevron-right'
  | 'clock'
  | 'compass'
  | 'external'
  | 'flag'
  | 'home'
  | 'map'
  | 'message'
  | 'more'
  | 'plane'
  | 'plus'
  | 'send'
  | 'sparkles'
  | 'user'
  | 'wallet';

function Icon({
  name,
  size = 20,
  strokeWidth = 1.8,
}: {
  name: IconName;
  size?: number;
  strokeWidth?: number;
}) {
  const paths: Record<IconName, ReactNode> = {
    'arrow-left': (
      <>
        <path d="m15 18-6-6 6-6" />
        <path d="M9 12h10" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    'chevron-left': <path d="m15 18-6-6 6-6" />,
    'chevron-right': <path d="m9 18 6-6-6-6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    compass: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z" />
      </>
    ),
    external: (
      <>
        <path d="M14 5h5v5M12 12l7-7" />
        <path d="M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
      </>
    ),
    flag: (
      <>
        <path d="M5 21V4" />
        <path d="M5 5h11l-2 3 2 3H5" />
      </>
    ),
    home: (
      <>
        <path d="m3 11 9-8 9 8" />
        <path d="M5 10v10h14V10M9 20v-6h6v6" />
      </>
    ),
    map: (
      <>
        <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" />
        <path d="M9 3v15M15 6v15" />
      </>
    ),
    message: (
      <>
        <path d="M20 15a4 4 0 0 1-4 4H8l-5 2 1.5-4A7.8 7.8 0 0 1 3 12a8 8 0 0 1 8-8h1a8 8 0 0 1 8 8v3Z" />
      </>
    ),
    more: (
      <>
        <circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" />
        <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
        <circle cx="19" cy="12" r="1" fill="currentColor" stroke="none" />
      </>
    ),
    plane: (
      <>
        <path d="m21 16-8-4V5.5a1.5 1.5 0 0 0-3 0V12l-8 4v2l8-2v4l-2 1.5V23l3.5-1 3.5 1v-1.5L13 20v-4l8 2v-2Z" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    send: (
      <>
        <path d="m22 2-7 20-4-9-9-4 20-7Z" />
        <path d="M22 2 11 13" />
      </>
    ),
    sparkles: (
      <>
        <path d="m12 3 1.2 3.8L17 8l-3.8 1.2L12 13l-1.2-3.8L7 8l3.8-1.2L12 3Z" />
        <path d="m19 14 .8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8L19 14ZM5 14l.6 1.4L7 16l-1.4.6L5 18l-.6-1.4L3 16l1.4-.6L5 14Z" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    wallet: (
      <>
        <path d="M4 6h14a2 2 0 0 1 2 2v11H4a2 2 0 0 1-2-2V6a3 3 0 0 1 3-3h12" />
        <path d="M16 11h6v5h-6a2.5 2.5 0 0 1 0-5Z" />
      </>
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

const tournaments = [
  {
    id: 1,
    level: 'M15',
    title: 'M15 Saarlouis',
    city: 'Saarlouis, Germany',
    dates: 'Jun 16 – 22',
    surface: 'Clay',
    deadline: 'Jun 5',
    prize: '$15,000',
    entry: 'ITF Entry',
    color: 'clay',
  },
  {
    id: 2,
    level: 'M25',
    title: 'M25 Kamen',
    city: 'Kamen, Germany',
    dates: 'Jun 23 – 29',
    surface: 'Clay',
    deadline: 'Jun 12',
    prize: '$25,000',
    entry: 'ITF Entry',
    color: 'lime',
  },
  {
    id: 3,
    level: 'M15',
    title: 'M15 Alkmaar',
    city: 'Alkmaar, Netherlands',
    dates: 'Jun 30 – Jul 6',
    surface: 'Clay',
    deadline: 'Jun 19',
    prize: '$15,000',
    entry: 'ITF Entry',
    color: 'blue',
  },
];

function Logo() {
  return (
    <div className="logo-mark">
      <span />
      <span />
    </div>
  );
}

function TournamentCard({
  tournament,
  added,
  onAdd,
  onOpen,
}: {
  tournament: (typeof tournaments)[number];
  added: boolean;
  onAdd: () => void;
  onOpen: () => void;
}) {
  return (
    <article className="tournament-card">
      <button className="card-main" onClick={onOpen} aria-label={`View ${tournament.title}`}>
        <div className="card-top">
          <span className={`level-badge ${tournament.color}`}>{tournament.level}</span>
          <span className="surface-dot">
            <i /> {tournament.surface}
          </span>
          <Icon name="chevron-right" size={17} />
        </div>
        <h3>{tournament.title}</h3>
        <p>{tournament.city}</p>
        <div className="card-facts">
          <span>
            <Icon name="calendar" size={15} />
            {tournament.dates}
          </span>
          <span>
            <Icon name="clock" size={15} />
            Entry by {tournament.deadline}
          </span>
        </div>
      </button>
      <div className="card-actions">
        <button className={added ? 'add-button added' : 'add-button'} onClick={onAdd}>
          <Icon name={added ? 'check' : 'plus'} size={17} />
          {added ? 'Added to tour' : 'Add to my tour'}
        </button>
        <button
          className="register-icon"
          onClick={() => window.open('https://www.itftennis.com/en/tournament-calendar/', '_blank')}
          aria-label="Open official tournament page"
        >
          <Icon name="external" size={18} />
        </button>
      </div>
    </article>
  );
}

function BottomNav({
  screen,
  setScreen,
  notify,
}: {
  screen: Screen;
  setScreen: (s: Screen) => void;
  notify: (s: string) => void;
}) {
  const items: { icon: IconName; label: string; target?: Screen }[] = [
    { icon: 'message', label: 'Chat', target: 'chat' },
    { icon: 'calendar', label: 'Calendar', target: 'calendar' },
    { icon: 'compass', label: 'Explore' },
    { icon: 'flag', label: 'My tour' },
    { icon: 'user', label: 'Profile' },
  ];
  return (
    <nav className="bottom-nav">
      {items.map((item) => {
        const active = item.target
          ? screen === item.target || (screen === 'detail' && item.target === 'chat')
          : false;
        return (
          <button
            key={item.label}
            className={active ? 'active' : ''}
            onClick={() =>
              item.target ? setScreen(item.target) : notify(`${item.label} is coming next`)
            }
          >
            <Icon name={item.icon} size={21} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function ChatScreen({
  added,
  toggleAdded,
  openDetail,
}: {
  added: number[];
  toggleAdded: (id: number) => void;
  openDetail: () => void;
}) {
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  return (
    <>
      <header className="app-header">
        <div className="brand">
          <Logo />
          <div>
            <strong>Baseline</strong>
            <span>AI tour planner</span>
          </div>
        </div>
        <button className="avatar">JM</button>
      </header>
      <main className="chat-screen">
        <div className="day-label">Today</div>
        <div className="user-message">
          I’ll be in Germany in June and July. Find me M15 and M25 clay events that make sense for
          my UTR.
        </div>
        <div className="assistant-message">
          <div className="ai-avatar">
            <Icon name="sparkles" size={17} />
          </div>
          <div>
            <p>
              I found a strong <b>3-week clay swing</b> with short travel between events. These are
              realistic for your 12.6 UTR and fit your €2,500 budget.
            </p>
            <div className="insight-row">
              <span>
                <Icon name="plane" size={15} /> 420 km total travel
              </span>
              <span>
                <Icon name="wallet" size={15} /> Est. €1,840
              </span>
            </div>
          </div>
        </div>
        <div className="result-heading">
          <span>Recommended tour</span>
          <small>3 tournaments</small>
        </div>
        <div className="card-stack">
          {tournaments.map((t, index) => (
            <TournamentCard
              key={t.id}
              tournament={t}
              added={added.includes(t.id)}
              onAdd={() => toggleAdded(t.id)}
              onOpen={index === 0 ? openDetail : openDetail}
            />
          ))}
        </div>
        <div className="assistant-message compact">
          <div className="ai-avatar">
            <Icon name="sparkles" size={17} />
          </div>
          <p>
            The first two are just <b>190 km apart</b>. I’d prioritize Saarlouis—the entry deadline
            is in 4 days.
          </p>
        </div>
        {sent && (
          <div className="user-message short">
            {message || 'Can you show me a hard court option?'}
          </div>
        )}
      </main>
      <div className="composer-wrap">
        <div className="suggestions">
          <button onClick={() => setMessage('Show cheaper options')}>Show cheaper options</button>
          <button onClick={() => setMessage('Only M15 events')}>Only M15 events</button>
        </div>
        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            if (message.trim()) setSent(true);
          }}
        >
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask about your tour…"
          />
          <button className="send-button" aria-label="Send">
            <Icon name="send" size={18} />
          </button>
        </form>
      </div>
    </>
  );
}

function DetailScreen({
  added,
  toggleAdded,
  goBack,
}: {
  added: boolean;
  toggleAdded: () => void;
  goBack: () => void;
}) {
  return (
    <main className="detail-screen">
      <div className="detail-hero">
        <div className="court-lines">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="detail-header">
          <button onClick={goBack}>
            <Icon name="arrow-left" />
          </button>
          <span>Tournament details</span>
          <button>
            <Icon name="more" />
          </button>
        </div>
        <div className="hero-copy">
          <div className="hero-badges">
            <span className="level-badge white">M15</span>
            <span className="verified">
              <Icon name="check" size={12} /> ITF verified
            </span>
          </div>
          <h1>M15 Saarlouis</h1>
          <p>Saarlouis, Germany</p>
        </div>
      </div>
      <div className="detail-body">
        <section className="date-panel">
          <div className="date-box">
            <small>JUN</small>
            <strong>16</strong>
            <span>MON</span>
          </div>
          <div className="date-line">
            <i />
            <span>7 days</span>
          </div>
          <div className="date-box">
            <small>JUN</small>
            <strong>22</strong>
            <span>SUN</span>
          </div>
        </section>
        <section className="quick-grid">
          <div>
            <span className="detail-icon clay-icon">◒</span>
            <small>SURFACE</small>
            <strong>Outdoor clay</strong>
          </div>
          <div>
            <span className="detail-icon">
              <Icon name="wallet" size={20} />
            </span>
            <small>PRIZE MONEY</small>
            <strong>$15,000 USD</strong>
          </div>
          <div>
            <span className="detail-icon">
              <Icon name="flag" size={20} />
            </span>
            <small>LEVEL</small>
            <strong>ITF World Tour</strong>
          </div>
          <div>
            <span className="detail-icon">
              <Icon name="map" size={20} />
            </span>
            <small>VENUE</small>
            <strong>TC Saarlouis</strong>
          </div>
        </section>
        <section className="deadline-card">
          <div className="deadline-date">
            <span>JUN</span>
            <b>05</b>
          </div>
          <div>
            <small>ENTRY DEADLINE</small>
            <strong>4 days remaining</strong>
            <p>Thursday at 14:00 GMT</p>
          </div>
          <Icon name="clock" size={22} />
        </section>
        <section className="fit-section">
          <div className="section-title">
            <h2>Your fit</h2>
            <span className="fit-score">Great match · 89%</span>
          </div>
          <div className="fit-bar">
            <i />
          </div>
          <div className="fit-points">
            <span>
              <Icon name="check" size={15} /> UTR range matches
            </span>
            <span>
              <Icon name="check" size={15} /> Within budget
            </span>
            <span>
              <Icon name="check" size={15} /> Preferred surface
            </span>
          </div>
        </section>
        <section className="travel-section">
          <div className="section-title">
            <h2>Travel & venue</h2>
            <button>View map</button>
          </div>
          <div className="mini-map">
            <div className="map-roads" />
            <span className="map-pin">
              <Icon name="map" size={18} />
            </span>
            <div className="map-label">
              <b>TC Saarlouis</b>
              <span>St. Nazairer Allee 10</span>
            </div>
          </div>
        </section>
      </div>
      <div className="detail-actions">
        <button className={added ? 'tour-action added' : 'tour-action'} onClick={toggleAdded}>
          <Icon name={added ? 'check' : 'plus'} size={18} />
          {added ? 'Added to tour' : 'Add to tour'}
        </button>
        <button
          className="primary-action"
          onClick={() => window.open('https://www.itftennis.com/en/tournament-calendar/', '_blank')}
        >
          Register <Icon name="external" size={17} />
        </button>
      </div>
    </main>
  );
}

function CalendarScreen({ openDetail }: { openDetail: () => void }) {
  const [week, setWeek] = useState(0);
  const weeks = ['June 16 – 22', 'June 23 – 29', 'June 30 – July 6'];
  return (
    <>
      <header className="calendar-header">
        <div>
          <small>MY TOUR</small>
          <h1>Germany clay swing</h1>
        </div>
        <button>
          <Icon name="more" />
        </button>
      </header>
      <main className="calendar-screen">
        <section className="tour-summary">
          <div>
            <strong>3</strong>
            <span>Tournaments</span>
          </div>
          <div>
            <strong>3 weeks</strong>
            <span>Duration</span>
          </div>
          <div>
            <strong>€1,840</strong>
            <span>Est. cost</span>
          </div>
        </section>
        <section className="week-switcher">
          <button onClick={() => setWeek((week + 2) % 3)}>
            <Icon name="chevron-left" />
          </button>
          <div>
            <small>3-WEEK VIEW</small>
            <strong>{weeks[week]}</strong>
          </div>
          <button onClick={() => setWeek((week + 1) % 3)}>
            <Icon name="chevron-right" />
          </button>
        </section>
        <section className="timeline">
          <div className="week-row">
            <div className="week-label">
              <small>WEEK 1</small>
              <b>16–22</b>
              <span>JUN</span>
            </div>
            <button className="timeline-event event-clay" onClick={openDetail}>
              <span className="event-tag">M15 · CLAY</span>
              <strong>Saarlouis</strong>
              <small>Saarlouis, DE</small>
              <div className="event-status">
                <i /> Entry closes in 4 days
              </div>
            </button>
          </div>
          <div className="travel-row">
            <span>
              <Icon name="plane" size={15} />
            </span>
            <div>
              <i />
              <b>2h 25m · 190 km</b>
              <i />
            </div>
          </div>
          <div className="week-row">
            <div className="week-label">
              <small>WEEK 2</small>
              <b>23–29</b>
              <span>JUN</span>
            </div>
            <button className="timeline-event event-lime">
              <span className="event-tag">M25 · CLAY</span>
              <strong>Kamen</strong>
              <small>Kamen, DE</small>
              <div className="event-status calm">
                <i /> Entry open
              </div>
            </button>
          </div>
          <div className="travel-row warning">
            <span>
              <Icon name="plane" size={15} />
            </span>
            <div>
              <i />
              <b>3h 10m · 230 km</b>
              <i />
            </div>
          </div>
          <div className="week-row">
            <div className="week-label">
              <small>WEEK 3</small>
              <b>30–06</b>
              <span>JUL</span>
            </div>
            <button className="timeline-event event-blue">
              <span className="event-tag">M15 · CLAY</span>
              <strong>Alkmaar</strong>
              <small>Alkmaar, NL</small>
              <div className="event-status calm">
                <i /> Entry open
              </div>
            </button>
          </div>
        </section>
        <section className="calendar-alert">
          <div className="alert-icon">!</div>
          <div>
            <strong>Tight turnaround</strong>
            <p>Only 16 hours between Kamen finals and travel to Alkmaar qualifying.</p>
          </div>
          <Icon name="chevron-right" size={18} />
        </section>
        <button className="add-tournament">
          <Icon name="plus" size={18} /> Add tournament
        </button>
      </main>
    </>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('chat');
  const [added, setAdded] = useState<number[]>([1, 2]);
  const [toast, setToast] = useState('');
  const toggleAdded = (id: number) =>
    setAdded((items) =>
      items.includes(id) ? items.filter((item) => item !== id) : [...items, id],
    );
  const notify = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(''), 1800);
  };

  return (
    <div className="app-shell">
      <div className="phone-app">
        {screen === 'chat' && (
          <ChatScreen
            added={added}
            toggleAdded={toggleAdded}
            openDetail={() => setScreen('detail')}
          />
        )}
        {screen === 'detail' && (
          <DetailScreen
            added={added.includes(1)}
            toggleAdded={() => toggleAdded(1)}
            goBack={() => setScreen('chat')}
          />
        )}
        {screen === 'calendar' && <CalendarScreen openDetail={() => setScreen('detail')} />}
        {screen !== 'detail' && <BottomNav screen={screen} setScreen={setScreen} notify={notify} />}
        {toast && <div className="toast">{toast}</div>}
      </div>
    </div>
  );
}
