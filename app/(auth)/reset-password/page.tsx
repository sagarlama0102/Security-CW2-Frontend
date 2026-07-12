import ResetPasswordForm from "../_components/ResetPasswordForm";
export const dynamic = 'force-dynamic';
export default async function Page({
    searchParams
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const query = await searchParams;
    const token = query.token as string | undefined;
    if(!token){
        throw new Error('Invalid or missing token');
    }

    return (
        <div>
            <ResetPasswordForm token={token} />
        </div>
    );
}