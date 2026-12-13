import 'server-only'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import dbConnect from '@/lib/dbConnect'
import UsersModel from '@/lib/database_models/users_model'

export const requireAdmin = async () => {
  const session = await auth()
  if (!session?.user?.email) {
    redirect('/api/auth/signin')
  }
  await dbConnect()
  const user = await UsersModel.findOne({ email: session.user.email }, 'role').lean<{ role?: string }>()
  const isAdmin = user?.role === 'admin'
  if (!isAdmin) {
    redirect('/')
  }
  return session
}
