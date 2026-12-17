'use client'

import '@ant-design/v5-patch-for-react-19';
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Result } from 'antd';

export default function LoadError({ title }: { title: string }) {
    const router = useRouter();
    const [isRetrying, startRetry] = useTransition();

    const handleRetry = () => {
        startRetry(() => {
            router.refresh();
        });
    };

    return (
        <Result
            status="error"
            title={title}
            subTitle="تحقق من اتصالك ثم حاول مرة أخرى."
            extra={
                <Button type="primary" loading={isRetrying} onClick={handleRetry}>
                    إعادة المحاولة
                </Button>
            }
        />
    );
}
