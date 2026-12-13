import 'server-only'
import { auth } from "@/auth";
import { requireAdmin } from "@/lib/_data_access/require_admin";
import { redirect } from 'next/navigation';

export async function addCourses() {
    const session = await auth()
    if (!session) {
    // redirect('/api/auth/signin?callbackUrl=/user');
    redirect('/api/auth/signin');
    }
    await requireAdmin();
}

export async function getCourses() {

}

export async function updateCourses() {
  const session = await auth()
  if (!session) {
    // redirect('/api/auth/signin?callbackUrl=/user');
    redirect('/api/auth/signin');
  }
  await requireAdmin();
}

export async function deleteCourses() {
  const session = await auth()
  if (!session) {
    // redirect('/api/auth/signin?callbackUrl=/user');
    redirect('/api/auth/signin');
  }
  await requireAdmin();
}