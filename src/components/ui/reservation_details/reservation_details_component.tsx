'use client'

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Descriptions, Form, Input, Popconfirm, Result, Space, Tag, Typography, message } from 'antd';
import type { DescriptionsProps } from 'antd';
const { Title } = Typography;
const { Item } = Form;
const { TextArea } = Input;
import { ArrowRightOutlined } from '@ant-design/icons';

import type { ReservationDetailsDTO } from '@/lib/_data_access/reservations';
import {
    confirmReservationRequestServerAction,
    rejectReservationRequestServerAction,
} from '@/lib/actions/admin_server_actions';
import {
    formatReservationDate,
    formatReservationDateTime,
    formatReservationTime,
    statusColors,
    statusLabels,
} from '@/components/ui/user_pages/reservations/reservation_display';

const sexInArabic: Record<string, string> = {
    male: 'ذكر',
    female: 'انثى',
};

interface DecisionFormValues {
    note?: string;
}

type DecisionInProgress = 'confirm' | 'reject' | null;

export function ReservationDetailsComponent({
    details,
    isAdmin,
    backHref,
}: {
    details: ReservationDetailsDTO | null;
    isAdmin: boolean;
    backHref: string;
}) {
    const router = useRouter();
    const [form] = Form.useForm<DecisionFormValues>();
    const [messageApi, contextHolder] = message.useMessage();
    const [decisionInProgress, setDecisionInProgress] = useState<DecisionInProgress>(null);
    const [isRejectConfirmOpen, setIsRejectConfirmOpen] = useState(false);

    const backButton = (
        <Link href={backHref}>
            <Button icon={<ArrowRightOutlined />} className='mb-4'>الرجوع للوراء</Button>
        </Link>
    );

    if (!details) {
        return (
            <div>
                {backButton}
                <Result status="404" title="لم يتم العثور على الطلب" />
            </div>
        );
    }

    const canDecide = isAdmin && details.status === 'pending';

    const handleConfirm = async () => {
        setDecisionInProgress('confirm');
        try {
            const result = await confirmReservationRequestServerAction(details.public_id, form.getFieldValue('note') ?? '');
            if (result) {
                messageApi.open({ type: 'success', content: 'تم تأكيد طلب الحجز بنجاح', duration: 6 });
                form.resetFields();
                router.refresh();
                return;
            }
            messageApi.open({ type: 'error', content: 'تعذر تأكيد الطلب. قد يكون تم تعديله بالفعل.', duration: 6 });
        } catch {
            messageApi.open({ type: 'error', content: 'حدث خطأ أثناء محاولة تأكيد الطلب', duration: 6 });
        } finally {
            setDecisionInProgress(null);
        }
    };

    const handleRejectClick = async () => {
        const note: string = form.getFieldValue('note') ?? '';
        if (!note.trim()) {
            form.setFields([{ name: 'note', errors: ['الرجاء كتابة سبب الرفض!'] }]);
            return;
        }
        try {
            await form.validateFields(['note']);
            setIsRejectConfirmOpen(true);
        } catch {
            setIsRejectConfirmOpen(false);
        }
    };

    const handleReject = async () => {
        setIsRejectConfirmOpen(false);
        setDecisionInProgress('reject');
        try {
            const result = await rejectReservationRequestServerAction(details.public_id, form.getFieldValue('note') ?? '');
            if (result) {
                messageApi.open({ type: 'success', content: 'تم رفض طلب الحجز بنجاح', duration: 6 });
                form.resetFields();
                router.refresh();
                return;
            }
            messageApi.open({ type: 'error', content: 'تعذر رفض الطلب. قد يكون تم تعديله بالفعل.', duration: 6 });
        } catch {
            messageApi.open({ type: 'error', content: 'حدث خطأ أثناء محاولة رفض الطلب', duration: 6 });
        } finally {
            setDecisionInProgress(null);
        }
    };

    const reservationItems: DescriptionsProps['items'] = [
        { key: 'date', label: 'التاريخ', children: formatReservationDate(details.start_time) },
        {
            key: 'time',
            label: 'الوقت',
            children: `${formatReservationTime(details.start_time)} إلى ${formatReservationTime(details.end_time)}`,
        },
        {
            key: 'status',
            label: 'حالة الطلب',
            children: <Tag color={statusColors[details.status]}>{statusLabels[details.status]}</Tag>,
        },
        { key: 'reason', label: 'سبب الحجز', children: <span className='whitespace-pre-wrap break-words'>{details.reason || '-'}</span> },
        {
            key: 'additional_information',
            label: 'ملاحظات اضافية',
            children: <span className='whitespace-pre-wrap break-words'>{details.additional_information || '-'}</span>,
        },
        { key: 'created_at', label: 'وقت الطلب', children: formatReservationDateTime(details.created_at) },
    ];

    const customerItems: DescriptionsProps['items'] = [
        { key: 'customer_name', label: 'الاسم كاملاً', children: details.customer_name },
        { key: 'customer_email', label: 'البريد الالكتروني', children: details.customer_email },
        { key: 'customer_phone_number', label: 'رقم الهاتف', children: <span dir="ltr">{details.customer_phone_number}</span> },
        { key: 'customer_sex', label: 'الجنس', children: sexInArabic[details.customer_sex] ?? (details.customer_sex || '-') },
    ];

    const decisionItems: DescriptionsProps['items'] = [
        {
            key: 'decision_note',
            label: 'ملاحظة الإدارة',
            children: <span className='whitespace-pre-wrap break-words'>{details.decision_note || '-'}</span>,
        },
        ...(isAdmin && details.decided_by_name ? [{ key: 'decided_by', label: 'بواسطة', children: details.decided_by_name }] : []),
        ...(details.decided_at ? [{ key: 'decided_at', label: 'وقت القرار', children: formatReservationDateTime(details.decided_at) }] : []),
    ];

    const hasDecision = details.status === 'confirmed' || details.status === 'rejected';

    return (
        <div className='max-w-3xl'>
            {contextHolder}
            {backButton}
            <Title level={2}>تفاصيل طلب الحجز</Title>

            <Descriptions bordered column={1} items={reservationItems} className='mb-6' />

            <Title level={4}>بيانات طالب الحجز</Title>
            <Descriptions bordered column={1} items={customerItems} className='mb-6' />

            {hasDecision && (
                <>
                    <Title level={4}>قرار الإدارة</Title>
                    <Descriptions bordered column={1} items={decisionItems} className='mb-6' />
                </>
            )}

            {canDecide && (
                <>
                    <Title level={4}>اتخاذ قرار</Title>
                    <Form form={form} layout='vertical'>
                        <Item
                            label='ملاحظة / سبب القرار'
                            name='note'
                            extra='الملاحظة مطلوبة عند رفض الطلب واختيارية عند تأكيده.'
                            rules={[{ max: 1000, message: 'الملاحظة طويلة جداً' }]}
                        >
                            <TextArea showCount={true} maxLength={1000} rows={4} />
                        </Item>
                        <Space>
                            <Popconfirm
                                title="هل تريد تأكيد هذا الطلب؟"
                                okText="نعم"
                                cancelText="لا"
                                onConfirm={handleConfirm}
                                disabled={decisionInProgress !== null}
                            >
                                <Button type="primary" loading={decisionInProgress === 'confirm'} disabled={decisionInProgress === 'reject'}>
                                    تأكيد الطلب
                                </Button>
                            </Popconfirm>
                            <Popconfirm
                                title="هل تريد رفض هذا الطلب؟"
                                okText="نعم"
                                cancelText="لا"
                                open={isRejectConfirmOpen}
                                onConfirm={handleReject}
                                onCancel={() => setIsRejectConfirmOpen(false)}
                            >
                                <Button
                                    danger
                                    onClick={handleRejectClick}
                                    loading={decisionInProgress === 'reject'}
                                    disabled={decisionInProgress === 'confirm'}
                                >
                                    رفض الطلب
                                </Button>
                            </Popconfirm>
                        </Space>
                    </Form>
                </>
            )}
        </div>
    );
}
