"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
    confirmReservationRequestByAdmin,
    getAdminReservationRequests,
    rejectReservationRequestByAdmin,
} from "@/lib/_data_access/reservations";

const optionalDecisionNoteSchema = z.string().trim().max(1000);
const requiredDecisionNoteSchema = optionalDecisionNoteSchema.min(1);

function revalidateReservationRequestPaths(reservationPublicId: string) {
    revalidatePath('/admin/reservations');
    revalidatePath(`/admin/reservations/requests/${reservationPublicId}`);
    revalidatePath('/user/reservations');
    revalidatePath(`/user/reservations/${reservationPublicId}`);
}

export async function getAdminReservationRequestsServerAction() {
    try {
        return await getAdminReservationRequests();
    } catch {
        return null;
    }
}

export async function confirmReservationRequestServerAction(reservationPublicId: string, note?: string) {
    if (!reservationPublicId) {
        return null;
    }

    const validatedNote = optionalDecisionNoteSchema.optional().safeParse(note);
    if (!validatedNote.success) {
        return null;
    }

    try {
        const result = await confirmReservationRequestByAdmin(reservationPublicId, validatedNote.data);
        if (result) {
            revalidateReservationRequestPaths(reservationPublicId);
        }

        return result;
    } catch {
        return null;
    }
}

export async function rejectReservationRequestServerAction(reservationPublicId: string, note: string) {
    if (!reservationPublicId) {
        return null;
    }

    const validatedNote = requiredDecisionNoteSchema.safeParse(note);
    if (!validatedNote.success) {
        return null;
    }

    try {
        const result = await rejectReservationRequestByAdmin(reservationPublicId, validatedNote.data);
        if (result) {
            revalidateReservationRequestPaths(reservationPublicId);
        }

        return result;
    } catch {
        return null;
    }
}
