export async function startMocks() {
  if (process.env.NODE_ENV === 'development') {
    const { worker } = await import('./browser.js');
    await worker.start({ onUnhandledRequest: 'bypass' });
  }
}


