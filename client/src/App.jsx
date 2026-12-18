import { useState } from 'react'
import { useEffect } from 'react'
import { getPosts } from './api/posts'

function App() {
  useEffect(() => {
    getPosts().then((data) => {
      console.log(data);
    });
  }, []);

  return (
    <div>
      <h1>keibo Blog</h1>
    </div>
  )
}

export default App
