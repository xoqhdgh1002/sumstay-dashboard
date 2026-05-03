type Env = {
  DASHBOARD_URL: string
  SYNC_SECRET: string
}

export default {
  async scheduled(_event: ScheduledEvent, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(triggerSync(env))
  },
}

async function triggerSync(env: Env): Promise<void> {
  try {
    const res = await fetch(`${env.DASHBOARD_URL}/api/sync`, {
      method: 'POST',
      headers: { 'X-Sync-Secret': env.SYNC_SECRET },
    })
    const body = await res.text()
    console.log('sync result', res.status, body)
  } catch (err) {
    console.error('sync failed', err)
  }
}
