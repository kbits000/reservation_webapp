import mongoose, {Schema} from "mongoose";

const NotificationsSchema = new Schema(
    {
        user: {type : Schema.Types.ObjectId, ref : "users", required: true},
        level: {type: String, required: true, default: 'info', enum: ['info', 'success', 'warning', 'error']},
        message: {type: String, required: true},
        link: {type: String},
        reservation: {type: Schema.Types.ObjectId, ref: "reservations"},
        is_read: {type: Boolean, default: false},
        read_time: {type: Date},
    },
    {timestamps: true}
);

NotificationsSchema.index({user: 1, createdAt: -1});

const NotificationsModel = mongoose.models.notifications || mongoose.model('notifications', NotificationsSchema);

export default NotificationsModel;
