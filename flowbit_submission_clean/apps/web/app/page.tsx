import React from 'react';

export default function Page() {
  return (
    <main style={{padding:32, fontFamily:'Inter, system-ui, sans-serif'}}>
      <h1>Flowbit - Dashboard (Scaffold)</h1>
      <p>This is a scaffold Next.js app. Connect it to the API at <code>{process.env.NEXT_PUBLIC_API_BASE}</code>.</p>
      <p>Pages included:</p>
      <ul>
        <li>/ - Dashboard UI placeholder</li>
        <li>/chat - Chat with Data UI placeholder</li>
      </ul>
      <p>Install Tailwind + shadcn/ui and replace UI placeholders for pixel-perfect design.</p>
    </main>
  );
}
