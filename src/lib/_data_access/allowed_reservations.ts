import 'server-only'

import { auth } from "@/auth";
import { requireAdmin } from "@/lib/_data_access/require_admin";
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/dbConnect';
import AllowedReservationsModel from "@/lib/database_models/allowed_reservations_model";
import DisallowedReservationsDatesModel from "@/lib/database_models/disallowed_reservations_dates_model";
import { StartReservationDateTime, EndReservationDateTime } from "@/lib/schemas/types";
import { getPendingOrConfirmedReservationsForSpecificDate } from '@/lib/_data_access/reservations';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc' // import utc plugin
import timezone from 'dayjs/plugin/timezone' // import timezone plugin
dayjs.extend(utc);
dayjs.extend(timezone);
const tz = "Asia/Riyadh";
import 'dayjs/locale/ar-sa' // import locale
dayjs.locale('ar-sa') // use locale

// type allowedTimesPlainOldJavascriptType = {
//     start_time: {
//         hour: string;
//         minutes: string;
//     };
//     end_time: {
//         hour: string;
//         minutes: string;
//     };
//     status: string;
// };

// function getAllAllowedReservationsDateTimeDTO(allowedTimesPlainOldJavascriptObject: allowedTimesPlainOldJavascriptType[]) {
//     const allowedReservationDetailsDateList = [];
//
//     for (const x of allowedTimesPlainOldJavascriptObject) {
//         // let startTime =  x['start_time']['hour'] + ":" + x['start_time']['minutes'];
//         let startTimeHour = x['start_time']['hour'];
//         let startTimeMinutes = x['start_time']['minutes'];
//         let startTimeMeridiem = '';
//         let endTimeHour = x['end_time']['hour'];
//         let endTimeMinutes = x['end_time']['minutes'];
//         let endTimeMeridiem = '';
//         let status = x['status'];
//
//         // let endTime = x['end_time']['hour'] + ":" + x['end_time']['minutes'];
//
//         if (parseInt(startTimeHour) < 12) {
//             // startTime = x['start_time']['hour'] + ":" + x['start_time']['minutes'] + " am";
//             startTimeHour = '' + startTimeHour;
//             // startTimeMeridiem = 'am';
//             startTimeMeridiem = 'ص';
//         } else if (parseInt(startTimeHour) === 12) {
//             // startTime = x['start_time']['hour'] + ":" + x['start_time']['minutes'] + " pm";
//             // startTimeMeridiem = 'pm';
//             startTimeMeridiem = 'م';
//         } else {
//             // let startHour = parseInt(x['start_time']['hour'])%12;
//             // const startHourString = startHour.toString();
//             // startTime = startHour.toString() + ":" + x['start_time']['minutes'] + " pm";
//             // startTime = (parseInt(x['start_time']['hour'])%12).toString() + ":" + x['start_time']['minutes'] + " pm";
//             // startTimeMeridiem = 'pm';
//             startTimeHour = (parseInt(startTimeHour)%12).toString();
//             startTimeMeridiem = 'م';
//         }
//
//         if (parseInt(startTimeMinutes) < 10) {
//             startTimeMinutes = '0' + startTimeMinutes;
//         }
//
//         if (parseInt(endTimeHour) < 12) {
//             // startTime = x['start_time']['hour'] + ":" + x['start_time']['minutes'] + " am";
//             endTimeHour = '' + endTimeHour;
//             // endTimeMeridiem = 'am';
//             endTimeMeridiem = 'م';
//         } else if (parseInt(endTimeHour) === 12) {
//             // startTime = x['start_time']['hour'] + ":" + x['start_time']['minutes'] + " pm";
//             // endTimeMeridiem = 'pm';
//             endTimeMeridiem = 'م';
//         } else {
//             // let startHour = parseInt(x['start_time']['hour'])%12;
//             // const startHourString = startHour.toString();
//             // startTime = startHour.toString() + ":" + x['start_time']['minutes'] + " pm";
//             // startTime = (parseInt(x['start_time']['hour'])%12).toString() + ":" + x['start_time']['minutes'] + " pm";
//             // endTimeMeridiem = 'pm';
//             endTimeHour = (parseInt(endTimeHour)%12).toString();
//             endTimeMeridiem = 'م';
//         }
//
//         if (parseInt(endTimeMinutes) < 10) {
//             endTimeMinutes = '0' + endTimeMinutes;
//         }
//
//         if (status === 'open') {
//             status = 'مفتوح';
//         }
//
//         const allowedEeservationDetailsDateObject = {
//             // year: x['date']['year'],
//             // month: x['date']['month'],
//             // day: x['date']['day'],
//             // start_time: {
//             //     hour: x['start_time']['hour'],
//             //     minutes: x['start_time']['minutes'],
//             // },
//             start_time: startTimeHour + ':' + startTimeMinutes + ' ' + startTimeMeridiem,
//             // end_time: {
//             //     hour: x['end_time']['hour'],
//             //     minutes: x['end_time']['minutes'],
//             // },
//             end_time: endTimeHour + ':' + endTimeMinutes + ' ' + endTimeMeridiem,
//             status: status,
//         }
//         allowedReservationDetailsDateList.push(allowedEeservationDetailsDateObject);
//     }
//     return allowedReservationDetailsDateList;
// }

export async function getAllAllowedReservationsDateTime(date: string) {
    const session = await auth()
    if (!session) {
    // redirect('/api/auth/signin?callbackUrl=/user');
    redirect('/api/auth/signin');
    }
    await requireAdmin();
    // TODO add checking user role functionallity
    if (!date) {
        return null;
    }
    try {
        await dbConnect();
        const dateSplitted =  date.split('_');
        let month = dateSplitted[1];
        if (dateSplitted[1][0] === '0') {
            month = dateSplitted[1][1];
        }

        let day = dateSplitted[2];
        if (dateSplitted[2][0] === '0') {
            day = dateSplitted[2][1];
        }
        const allowedTimes = await AllowedReservationsModel.find({'date.year': dateSplitted[0],
                'date.month': month,
                'date.day': day,
        }).lean();

        // const allowedTimesDTO = getAllAllowedReservationsDateTimeDTO(allowedTimes);
        // getAllAllowedReservationsDateTimeDTO function
        // allowedTimesDTO
        // ------------start------------------
        const allowedReservationDetailsDateList = [];

        for (const x of allowedTimes) {
            let startTimeHour = x['start_time']['hour'];
            let startTimeMinutes = x['start_time']['minutes'];
            let startTimeMeridiem = '';
            let endTimeHour = x['end_time']['hour'];
            let endTimeMinutes = x['end_time']['minutes'];
            let endTimeMeridiem = '';
            let status = x['status'];

            if (parseInt(startTimeHour) < 12) {
                startTimeHour = '' + startTimeHour;
                startTimeMeridiem = 'ص';
            } else if (parseInt(startTimeHour) === 12) {
                startTimeMeridiem = 'م';
            } else {
                startTimeHour = (parseInt(startTimeHour)%12).toString();
                startTimeMeridiem = 'م';
            }

            if (parseInt(startTimeMinutes) < 10) {
                startTimeMinutes = '0' + startTimeMinutes;
            }

            if (parseInt(endTimeHour) < 12) {
                endTimeHour = '' + endTimeHour;
                endTimeMeridiem = 'م';
            } else if (parseInt(endTimeHour) === 12) {
                endTimeMeridiem = 'م';
            } else {
                endTimeHour = (parseInt(endTimeHour)%12).toString();
                endTimeMeridiem = 'م';
            }

            if (parseInt(endTimeMinutes) < 10) {
                endTimeMinutes = '0' + endTimeMinutes;
            }

            if (status === 'open') {
                status = 'مفتوح';
            }

            const allowedEeservationDetailsDateObject = {
                start_time: startTimeHour + ':' + startTimeMinutes + ' ' + startTimeMeridiem,
                end_time: endTimeHour + ':' + endTimeMinutes + ' ' + endTimeMeridiem,
                status: status,
            }
            allowedReservationDetailsDateList.push(allowedEeservationDetailsDateObject);
        }
        return allowedReservationDetailsDateList;

        // ------------end--------------------


        // return allowedTimesDTO;
    } catch {
        return null;
    }
}

export async function addAllReservationofDate(date: string) {
    const session = await auth()
    if (!session) {
    // redirect('/api/auth/signin?callbackUrl=/user');
    redirect('/api/auth/signin');
    }
    await requireAdmin();
    // TODO add checking user role functionallity
    try {
        await dbConnect();

        // const allowedTimes = await AllowedReservationsModel.findOne({'date': date});
        // return allowedTimes;
    } catch {

    }

}

async function doesAllowedReservationDateTimeExist(startDate: StartReservationDateTime, endDate: EndReservationDateTime) {
    const session = await auth()
    if (!session) {
        // redirect('/api/auth/signin?callbackUrl=/user');
        redirect('/api/auth/signin');
    }
    // TODO add checking user role functionallity
    if (!startDate || !endDate) {
        return null;
    }
    try {
        await dbConnect();
        const allowedReservationDateTimeDocument = await AllowedReservationsModel.findOne({
            'date.year': startDate.startDateYear,
            'date.month': startDate.startDateMonth,
            'date.day': startDate.startDateDay,
            'start_time.hour': startDate.startDateHour,
            'start_time.minutes': startDate.startDateMinutes,
            'end_time.hour': endDate.endDateHour,
            'end_time.minutes': endDate.endDateMinutes
        })

        if (!allowedReservationDateTimeDocument) {
            // already exists
            return {
                success: false,
                message: 'Allowed reservation date time already exists',
            };
        } else {
            return {
                success: true,
                message: 'Allowed reservation date time does not exist',
            };
        }
    } catch {
        return null;
    }
}

export async function addAllowedReservationDateTime(startDate: StartReservationDateTime, endDate: EndReservationDateTime) {
    const session = await auth()
    if (!session) {
        // redirect('/api/auth/signin?callbackUrl=/user');
        redirect('/api/auth/signin');
    }
    await requireAdmin();
    // TODO add checking user role functionallity
    if (!startDate || !endDate) {
        return null;
    }
    try {
        await dbConnect();
        const exists = await doesAllowedReservationDateTimeExist(startDate, endDate);
        if (exists?.success) {
            // it is added
            return {
                success: false,
                message: 'Allowed reservation date time already exists',
            }
        } else if (exists === null) {
            // error
            return null;
        }

        const reservationDateTimeDetailsDocument = new AllowedReservationsModel(
            {
                date: {
                    year: startDate.startDateYear,
                    month: startDate.startDateMonth,
                    day: startDate.startDateDay
                },
                start_time: {
                    hour: startDate.startDateHour,
                    minutes: startDate.startDateMinutes
                },
                end_time: {
                    hour: endDate.endDateHour,
                    minutes: endDate.endDateMinutes
                }
            }
        );
        // const added = await reservationDateTimeDetailsDocument.save().then(
        //     savedDoc => {
        //         try {
        //             if (savedDoc === reservationDateTimeDetailsDocument) {
        //                 return {
        //                     success: true,
        //                     message: 'reservation date time added successfully',
        //                 };
        //             }
        //         } catch {
        //             return null;
        //         }
        //
        //     }
        // )
        const savedDoc = await reservationDateTimeDetailsDocument.save();
        if (savedDoc === reservationDateTimeDetailsDocument) {
            return {
                success: true,
                message: 'reservation date time added successfully',
            };
        }

        // it is not added
        // 1- check if the date time is already added
        // if yes, then do
        // else, add the reservation date time
        // const allowedReservationDateTime = await AllowedReservationsModel.findOne({'date': date});
        // return allowedTimes;
        return {
            success: true,
            message: 'reservation date time added successfully',
        };
    } catch {
        return null;
    }
}

export async function getAllAllowedReservationsDateYearMonthDay() {
    const session = await auth()
    if (!session) {
        // redirect('/api/auth/signin?callbackUrl=/user');
        redirect('/api/auth/signin');
    }
    await requireAdmin();
    // TODO add checking user role functionallity
    try {
        await dbConnect();
        // const allAllowedReservationsDateYearMonthDay = await AllowedReservationsModel.find({ }, 'date').lean().distinct(['date.year date.month date.day']);
        const allAllowedReservationsDateYearMonthDay = await AllowedReservationsModel.aggregate([
            {
                $project: {
                    year: "$date.year",
                    month: "$date.month",
                    day: "$date.day"
                }
            },
            {
                $group: {
                    _id: {
                        year: "$year",
                        month: "$month",
                        day: "$day"
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    year: "$_id.year",
                    month: "$_id.month",
                    day: "$_id.day"
                }
            }
        ]);

        console.log("allAllowedReservationsDateYearMonthDay: ", allAllowedReservationsDateYearMonthDay);

        // return allAllowedReservationsDateYearMonthDayDTO(allAllowedReservationsDateYearMonthDay);
        return true;
    } catch {
        return null;
    }
}

// function allAllowedReservationsDateYearMonthDayDTO(allAllowedReservationsDateYearMonthDayPlainOldJavaScriptObject) {
//     console.log("Length: ", allAllowedReservationsDateYearMonthDayPlainOldJavaScriptObject.length);
//     return true;
// }

export async function getAllOpenReservations() {
    try {
        await dbConnect();

        const allOpenReservations = await AllowedReservationsModel.find({status: 'open'}).lean();
        console.log("allOpenReservations status: ", allOpenReservations);
        const allOpenReservationsDTO = [];

        for (const openReservation of allOpenReservations) {
            // const openReservationDayjsObject;
            allOpenReservationsDTO.push({

            })
        }
    } catch {
        return null;
    }
}

export async function getAllAvailableTimeSlotsForDate(dateInISO8601Format: string) {    // TODO complete this function
    try {
        // const dateInISO8601Format = '2025-07-06T21:00:00.000Z';        // TODO remove this variable

        // check if string is in ISO 8601 format
        const dateObj = new Date(dateInISO8601Format);
        if (!isNaN(dateObj.getTime()) && dateInISO8601Format === dateObj.toISOString()) {
        } else {
            return null;
        }

        await dbConnect();

        // console.log('server  start, ')
        const disallowedReservationsForDate = await DisallowedReservationsDatesModel.find({date: dateObj}).lean();

        const allDisallowedReservationsForDateList = [];
        let id = 0;
        for (const disallowedReservation of disallowedReservationsForDate) {
            const disallowedReservationDTO = {
                key: id,
                date: disallowedReservation['date'],
                start_time: disallowedReservation['start_time'],
                end_time: disallowedReservation['end_time']
            }
            allDisallowedReservationsForDateList.push(disallowedReservationDTO);
            id++;
        }

        // ----------------------------Start----------------------------------------
        // -----------Get Pending or Confirmed Reservations for Specific Date----------
        const allPendingOrClosedReservations = await getPendingOrConfirmedReservationsForSpecificDate(dateInISO8601Format);
        if (!allPendingOrClosedReservations) {
            return null;
        }
        // ------------------------------end----------------------------------------


        // ----------------------------Start----------------------------------------
        // ---------Generate Reservations for Specific Date based on Settings-------
        // TODO import reservations settings

        const autoGeneratedReservationTimeSlots = [];
        // FROM SETTINGS --- START ---
        let start_hour = 8;
        // let end_hour =  23;
        const day_of_week = dateObj.getDay();
        const year = dateObj.getFullYear();
        const month = dateObj.getMonth();
        const day_of_month = dateObj.getDate();
        // FROM SETTINGS --- END ---

        for (let step = 0; step < 15; step++) {
            // const start_time = new Date(2025, 8, 1, hours, 0, 0, 0);
            const start_time_temp: dayjs.Dayjs = dayjs()
                .set('year', year)
                .set('month', month)
                .set('date', day_of_month)
                .set('hour', start_hour)
                .set('minute', 0)
                .set('second', 0)
                .set('millisecond', 0)
                .tz(tz);

            const end_time_temp = dayjs()
                .set('year', year)
                .set('month', month)
                .set('date', day_of_month)
                .set('hour', start_hour+1)
                .set('minute', 0)
                .set('second', 0)
                .set('millisecond', 0)
                .tz(tz);

            autoGeneratedReservationTimeSlots.push({
                start_time: start_time_temp.toISOString(),
                end_time: end_time_temp.toISOString()
            });

            start_hour++;
        }


        const filteredReservationsDTOList = [];
        // Do Intersection of disallowed times, pending or closed reservations and auto generated reservations
        loop1: for (const autoGeneratedReservation of autoGeneratedReservationTimeSlots) {
            // console.log('autoGeneratedReservation: ', autoGeneratedReservation);
            for (const disallowedReservation of allDisallowedReservationsForDateList) {
                if (disallowedReservation['start_time'].toISOString() === autoGeneratedReservation['start_time']
                    || disallowedReservation['end_time'].toISOString() === autoGeneratedReservation['end_time']) {
                    continue loop1;
                }
            }
            for (const pendingOrClosedReservation of allPendingOrClosedReservations) {
                if (pendingOrClosedReservation['start_time'] === autoGeneratedReservation['start_time']
                    && pendingOrClosedReservation['end_time'] === autoGeneratedReservation['end_time']) {
                    continue loop1;
                }
            }
            const time_formatted_local_start = new Date(autoGeneratedReservation['start_time']);
            const time_formatted_local_end = new Date(autoGeneratedReservation['end_time']);
            filteredReservationsDTOList.push({
                start_time: time_formatted_local_start.toISOString(),
                end_time: time_formatted_local_end.toISOString()
            });
        }

        // ------------------------------end----------------------------------------
        // console.log('filteredReservationsDTOList: ', filteredReservationsDTOList);

        return filteredReservationsDTOList;
    } catch {
        return null;
    }
}