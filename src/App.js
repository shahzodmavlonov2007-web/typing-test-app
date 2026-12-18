import { useEffect, useState } from "react"

export default function App() {
  const [name, setName] = useState('');
  const [time, setTime] = useState(30);
  const [isStarted, setIsStarted] = useState(false);
  const [savedResults, setSavedResults] = useState(function () {
    const data = localStorage.getItem('results')
    return data ? JSON.parse(data) : [];
  })

  function clearForm() {
    setName('');
    setTime(30)
  }

  function handleStart(e) {
    e.preventDefault()
    setIsStarted(true)
  }

  useEffect(function () {
    localStorage.setItem('results', JSON.stringify(savedResults))
  }, [savedResults])

  return <div className="app">
    <Header />
    {!isStarted && <Navigation name={name} onSetName={setName} time={time} onSetTime={setTime} onStart={handleStart} />}
    {!isStarted && <ScoreBoard savedResults={savedResults} />}
    {isStarted && <TypingTest onSetSavedResults={setSavedResults} time={time} onIsStarted={setIsStarted} name={name} clearForm={clearForm} />}
  </div>
}

// HEADER
function Header() {
  const [curOpen, setCurOpen] = useState('');

  function handleClick(e) {
    setCurOpen(curOpen => curOpen === e.target.textContent.toLowerCase() ? '' : e.target.textContent.toLowerCase())
  }

  useEffect(function () {
    function callback(e) {
      if (!curOpen) return
      if (e.code === 'Escape') {
        setCurOpen('')
        console.log('ishladim')
      }
    }

    document.addEventListener('keydown', callback)

    return function () {
      document.removeEventListener('keydown', callback)
    }
  }, [curOpen])

  return <div className="header">
    <span>⌨️ Typing Test</span>
    <button onClick={handleClick}>About</button>
    <button onClick={handleClick}>Instructions</button>
    {curOpen && <p>{curOpen}</p>}
  </div>
}

// NAVIGATION
function Navigation({ name, onSetName, time, onSetTime, onStart }) {

  return <form className="navigation" onSubmit={onStart}>
    Name: <input value={name} onChange={(e) => onSetName((name) => e.target.value)} type="text" placeholder="Enter your name..." required />

    Time: <select value={time} onChange={(e) => onSetTime((time) => Number(e.target.value))}>
      <option value={15}>15 sec</option>
      <option value={30}>30 sec</option>
      <option value={60}>60 sec</option>
    </select>

    <button>Start</button>
  </form>
}
// SCOREBOARD
function ScoreBoard({ savedResults }) {
  return <ul className="scoreboard">
    {savedResults.map((obj, i) => {
      return <li style={{ display: 'flex', gap: '30px' }} key={i}>
        <span>🕣{obj.time}</span>
        <span>{obj.name}</span>
        <span>✅{obj.score} WPM</span>
      </li>
    })}
  </ul>
}
// TYPING TEST
function TypingTest({ time, onIsStarted, name, onSetSavedResults, clearForm }) {
  const [curTime, setCurTime] = useState(time);
  const [text, setText] = useState('')
  const [userInput, setUserInput] = useState('');

  function calcNumWords(time) {
    if (!userInput.length) return 0
    const NumberOfCharacters = userInput.length;
    return Math.round(((NumberOfCharacters * (60 / time)) / 5) / 100 * calcAccuracy(time))
  }

  function calcAccuracy(time) {
    if (!userInput.length) return 0
    const numOfCorrect = userInput.split('').filter((char, i) => char === text[i]).length;
    return Math.round((numOfCorrect / userInput.length) * 100);
  }

  useEffect(function () {
    if (!curTime) return;
    if (!text) return;

    function callback(e) {
      if (e.key.length === 1) {
        setUserInput(userInput => userInput += e.key)
      }
      if (e.key === 'Backspace') {
        setUserInput(userInput => userInput.slice(0, -1))
      }
    }

    document.addEventListener('keydown', callback)

    return () => document.removeEventListener('keydown', callback)
  }, [curTime, text])

  useEffect(function () {
    async function fetchWords() {
      const res = await fetch('https://random-word-api.herokuapp.com/word?number=70');
      const data = await res.json();
      setText(text => data.join(' '))
    }
    fetchWords()
  }, [])

  useEffect(function () {
    const timer = setTimeout(function () {
      if (!text) return;
      if (!curTime) return;

      setCurTime(time => time - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [curTime, text])

  function handleBackPause() {
    onIsStarted(false);
    if (!curTime) {
      onSetSavedResults(savedResults => [...savedResults, {
        time: new Date(Date.now()).toLocaleDateString(),
        score: calcNumWords(time),
        name
      }])
    }
    clearForm()
  }

  return <div className="typingtest">
    <p>Test your typing skills 🧑🏿‍💻</p>
    <div className="results">
      <span>{curTime ? 'calculating...' : calcNumWords(time)} word/min 🚀</span>
      <span>{curTime ? 'calculating...' : userInput.split('').length} characters ✅</span>
      <span>{curTime ? 'calculating...' : calcAccuracy(time)} accuracy 🎯</span>
    </div>
    <p>{curTime ? curTime : 'time is up ⏱️'}</p>
    <p>{text.split('').map((char, i) => {
      return <span key={i} className={
        userInput[i] === undefined ? '' : userInput[i] === char ? 'correct' : 'wrong'
      }>{char}</span>
    })}</p>
    {!!curTime && <button onClick={handleBackPause}>back</button>}
    {!curTime && <button onClick={handleBackPause}>save</button>}
  </div>
}