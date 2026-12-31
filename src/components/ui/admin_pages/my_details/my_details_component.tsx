'use client'

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Descriptions, Form, Input, Result, Select, Typography, message } from 'antd';
import type { DescriptionsProps } from 'antd';
const { Title } = Typography;
const { Item } = Form;
import { EditOutlined } from '@ant-design/icons';
import { updateCurrentUserDetailsServerAction } from '@/lib/actions/server_actions';

const sexInArabic: Record<string, string> = {
    male: 'ذكر',
    female: 'انثى',
};

export interface MyDetailsData {
    fullName: string;
    accountName: string;
    email: string;
    phoneNumber: string;
    sex: string;
    role?: string;
}

interface EditableDetailsFormValues {
    fullName: string;
    phoneNumber: string;
    sex: string;
}

export function MyDetailsComponent({ details }: { details: MyDetailsData | null }) {
    const router = useRouter();
    const [form] = Form.useForm<EditableDetailsFormValues>();
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [messageApi, contextHolder] = message.useMessage();

    if (!details) {
        return (
            <div>
                <Title level={2}>بياناتي</Title>
                <Result status="error" title="تعذر تحميل البيانات" />
            </div>
        )
    }

    const startEditing = () => {
        form.setFieldsValue({
            fullName: details.fullName,
            phoneNumber: details.phoneNumber,
            sex: details.sex,
        });
        setIsEditing(true);
    }

    const cancelEditing = () => {
        form.resetFields();
        setIsEditing(false);
    }

    const onFinish = async (values: EditableDetailsFormValues) => {
        setSaving(true);
        try {
            const response = await updateCurrentUserDetailsServerAction(values);
            if (response.success) {
                messageApi.open({ type: 'success', content: 'تم حفظ البيانات' });
                setIsEditing(false);
                router.refresh();
            } else {
                messageApi.open({ type: 'error', content: 'تعذر حفظ البيانات' });
            }
        } catch {
            messageApi.open({ type: 'error', content: 'تعذر حفظ البيانات' });
        } finally {
            setSaving(false);
        }
    }

    const items: DescriptionsProps['items'] = [
        { key: 'fullName', label: 'الاسم كاملاً', children: details.fullName },
        { key: 'accountName', label: 'الاسم في البريد الالكتروني', children: details.accountName },
        { key: 'email', label: 'البريد الالكتروني', children: details.email },
        { key: 'phoneNumber', label: 'رقم الهاتف', children: <span dir="ltr">{details.phoneNumber}</span> },
        { key: 'sex', label: 'الجنس', children: sexInArabic[details.sex] ?? details.sex },
        ...(details.role ? [{ key: 'role', label: 'الصلاحية', children: details.role }] : []),
    ];

    return (
        <div>
            {contextHolder}
            <div className='flex items-center justify-between mb-4'>
                <Title level={2} className='!mb-0'>بياناتي</Title>
                {!isEditing && (
                    <Button icon={<EditOutlined />} onClick={startEditing}>تعديل</Button>
                )}
            </div>
            {!isEditing && (
                <Descriptions bordered column={1} items={items} />
            )}
            {isEditing && (
                <Form form={form} layout='vertical' onFinish={onFinish} className='max-w-xl'>
                    <Item
                        label='الاسم كاملاً'
                        name='fullName'
                        rules={[
                            { required: true, whitespace: true, message: 'الرجاء كتابة اسمك كاملاً!' },
                            { max: 100, message: 'الاسم طويل جداً' },
                        ]}
                    >
                        <Input />
                    </Item>
                    <Item label='الاسم في البريد الالكتروني'>
                        <Input value={details.accountName} disabled={true} />
                    </Item>
                    <Item label='البريد الالكتروني'>
                        <Input value={details.email} disabled={true} />
                    </Item>
                    <Item
                        label='رقم الهاتف'
                        name='phoneNumber'
                        rules={[
                            { required: true, message: 'الرجاء ادخال رقم الهاتف!' },
                            { pattern: /^05\d{8}$/, message: 'رقم الهاتف يجب أن يكون بصيغة 05XXXXXXXX' },
                        ]}
                    >
                        <Input dir='ltr' placeholder='05XXXXXXXX' />
                    </Item>
                    <Item
                        label='الجنس'
                        name='sex'
                        rules={[{ required: true, message: 'الرجاء اختيار الجنس!' }]}
                    >
                        <Select
                            options={[
                                { value: 'male', label: sexInArabic.male },
                                { value: 'female', label: sexInArabic.female },
                            ]}
                        />
                    </Item>
                    <div className='flex gap-2'>
                        <Button type='primary' htmlType='submit' loading={saving}>حفظ</Button>
                        <Button onClick={cancelEditing} disabled={saving}>إلغاء</Button>
                    </div>
                </Form>
            )}
        </div>
    )
}
