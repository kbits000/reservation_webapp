'use server';

import { auth } from "@/auth";
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getAllAvailableTimeSlotsForDate } from '@/lib/_data_access/allowed_reservations';
import { formattedFieldTypesOfUserReservationForm } from "@/lib/schemas/types";
import {
    addReservation,
    cancelCurrentUserReservation,
    getCurrentUserReservations,
    getReservationDetails
} from "@/lib/_data_access/reservations";

export async function getAvailableTimeSlotsForDate(dateInISO8601Format: string) {
    try {
        // check if string is in ISO 8601 format
        const dateObj = new Date(dateInISO8601Format);
        if (!isNaN(dateObj.getTime()) && dateInISO8601Format === dateObj.toISOString()) {
        } else {
            return null;
        }

    } catch {
        return null;
    }
}

export async function getAllAvailableTimeSlotsForDateServerAction(dateInISO8601Format: string) {
    try {
        // check if string is in ISO 8601 format
        const dateObj = new Date(dateInISO8601Format);
        if (!isNaN(dateObj.getTime()) && dateInISO8601Format === dateObj.toISOString()) {
        } else {
            return null;
        }

        const allAvailableTimeSlotsForDate = await getAllAvailableTimeSlotsForDate(dateInISO8601Format);
        return allAvailableTimeSlotsForDate;
    } catch {
        return null;
    }
}

export async function makeReservationServerAction() {
    try {

    } catch {
        return null;
    }
}

export async function redirectToReservingDetailsPageServerAction(selectedStartTime: string, selectedEndTime: string) {
    const session = await auth()
    if (!session) {
        redirect('/api/auth/signin');
    }

    const params = new URLSearchParams({
        startTime: selectedStartTime,
        endTime: selectedEndTime,
    });
    redirect(`/reservation/reserving_details?${params.toString()}`);
}

export async function submitReservationRequest(formData: formattedFieldTypesOfUserReservationForm) {
    const session = await auth();
    if (!session) {
        redirect('/api/auth/signin');
    }

    try {
        const result = await addReservation(formData);

        return result === true;
    } catch {
        return null;
    }
}

export async function getCurrentUserReservationsServerAction() {
    const session = await auth();
    if (!session) {
        redirect('/api/auth/signin');
    }

    try {
        return await getCurrentUserReservations();
    } catch {
        return null;
    }
}

export async function getReservationDetailsServerAction(reservationPublicId: string) {
    const session = await auth();
    if (!session) {
        redirect('/api/auth/signin');
    }

    if (!reservationPublicId) {
        return null;
    }

    try {
        return await getReservationDetails(reservationPublicId);
    } catch {
        return null;
    }
}

export async function cancelCurrentUserReservationServerAction(reservationPublicId: string) {
    const session = await auth();
    if (!session) {
        redirect('/api/auth/signin');
    }

    if (!reservationPublicId) {
        return null;
    }

    try {
        const result = await cancelCurrentUserReservation(reservationPublicId);

        if (result) {
            revalidatePath('/user');
            revalidatePath('/user/reservations');
        }

        return result;
    } catch {
        return null;
    }
}