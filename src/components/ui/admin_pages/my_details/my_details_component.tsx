'use client'

import { Descriptions, Result, Typography } from 'antd';
import type { DescriptionsProps } from 'antd';
const { Title } = Typography;

export interface MyDetailsData {
    fullName: string;
    accountName: string;
    email: string;
    phoneNumber: string;
    sex: string;
    role?: string;
}

export function MyDetailsComponent({ details }: { details: MyDetailsData | null }) {
    if (!details) {
        return (
            <div>
                <Title level={2}>بياناتي</Title>
                <Result status="error" title="تعذر تحميل البيانات" />
            </div>
        )
    }

    const items: DescriptionsProps['items'] = [
        { key: 'fullName', label: 'الاسم كاملاً', children: details.fullName },
        { key: 'accountName', label: 'الاسم في البريد الالكتروني', children: details.accountName },
        { key: 'email', label: 'البريد الالكتروني', children: details.email },
        { key: 'phoneNumber', label: 'رقم الهاتف', children: <span dir="ltr">{details.phoneNumber}</span> },
        { key: 'sex', label: 'الجنس', children: details.sex },
        ...(details.role ? [{ key: 'role', label: 'الصلاحية', children: details.role }] : []),
    ];

    return (
        <div>
            <Title level={2}>بياناتي</Title>
            <Descriptions bordered column={1} items={items} />
        </div>
    )
}
