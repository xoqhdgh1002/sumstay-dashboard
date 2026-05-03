import BottomNav from '@/components/nav/BottomNav'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div style={{ paddingBottom: 64, minHeight: '100vh' }}>
        {children}
      </div>
      <BottomNav />
    </>
  )
}
