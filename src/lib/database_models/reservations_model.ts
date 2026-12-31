import mongoose, {Schema} from "mongoose";
import {v4 as uuidv4} from 'uuid';

const ReservationConfirmationInformation = new Schema ({
    confirmed_by: {type: Schema.Types.ObjectId, ref: "users"},
    confirmed_at: {type: Date},
    confirmation_notes: {type: String}
});

const ReservationDecisionInformation = new Schema ({
    decided_by: {type: Schema.Types.ObjectId, ref: "users"},
    decided_at: {type: Date},
    note: {type: String, trim: true, maxlength: 1000}
});

const ReservationsSchema = new Schema(
    {
        public_id: {
            type: Schema.Types.UUID,
            default: uuidv4,
            unique: true,
            index: true
        },
        customer: {type: Schema.Types.ObjectId, ref: "users", required: true},
        date: {type: Date, required: true},
        start_time: {type: Date, required: true},
        end_time: {type: Date, required: true},
        reason: {type: String, trim: true, required: true},
        status: {type: String, required: true, default: 'pending', enum:['pending', 'rejected', 'cancelled', 'confirmed']},
        additional_information: {type: String},
        confirmation: ReservationConfirmationInformation,
        decision: ReservationDecisionInformation,
        notes: {type: String},
    },
    {timestamps: true}
);

const ReservationsModel = mongoose.models.reservations || mongoose.model('reservations', ReservationsSchema);

export default ReservationsModel;