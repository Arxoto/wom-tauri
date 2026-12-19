import { useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import './App.css';

function App() {
  const [greetMsg, setGreetMsg] = useState('');
  const [name, setName] = useState('');

  async function greet() {
    // Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
    setGreetMsg(await invoke('greet', { name }));
  }

  return (
    <main className="m-0 flex flex-col justify-center p-10">
      <h1 className="text-center">Welcome to W</h1>

      <div className="flex justify-center p-1">
        <img
          src="/w.svg"
          className="h-30 drop-shadow-md drop-shadow-blue-300 transition hover:drop-shadow-lg hover:drop-shadow-blue-400"
          alt="W logo"
        />
      </div>

      <form
        className="flex justify-center"
        onSubmit={(e) => {
          e.preventDefault();
          greet();
        }}
      >
        <input
          id="greet-input"
          className="mx-4 rounded-lg border border-gray-50 bg-white px-3 py-2 shadow-sm"
          onChange={(e) => setName(e.currentTarget.value)}
          placeholder="Enter a name..."
        />
        <button
          type="submit"
          className="cursor-pointer rounded-lg border border-gray-50 bg-white px-3 py-2 shadow-sm hover:shadow-md active:bg-gray-50"
        >
          Greet
        </button>
      </form>
      <p className="p-5 text-center">{greetMsg}</p>
    </main>
  );
}

export default App;
