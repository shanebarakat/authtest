import { createClient } from "@/lib/supabase/server";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { LogoutButton } from "@/components/auth/logout-button";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const avatarUrl = user?.user_metadata?.avatar_url;
  const fullName = user?.user_metadata?.full_name || user?.user_metadata?.name;
  const email = user?.email;
  const provider = user?.app_metadata?.provider || "email";

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 p-4">
      <div className="max-w-2xl mx-auto pt-12">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Dashboard</CardTitle>
              <CardDescription>Welcome to your profile</CardDescription>
            </div>
            <LogoutButton />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Avatar"
                  className="w-20 h-20 rounded-full border-2 border-gray-700"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gray-700 flex items-center justify-center text-2xl font-bold text-white">
                  {email?.[0]?.toUpperCase() || "?"}
                </div>
              )}
              <div className="space-y-1">
                {fullName && (
                  <h3 className="text-xl font-semibold text-white">{fullName}</h3>
                )}
                <p className="text-gray-400">{email}</p>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-700 text-gray-300 capitalize">
                  {provider}
                </span>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-800">
              <h4 className="text-sm font-medium text-gray-400 mb-4">Account Details</h4>
              <dl className="space-y-3">
                <div className="flex justify-between">
                  <dt className="text-gray-500">User ID</dt>
                  <dd className="text-gray-300 font-mono text-sm">{user?.id?.slice(0, 8)}...</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Email Verified</dt>
                  <dd className="text-gray-300">
                    {user?.email_confirmed_at ? (
                      <span className="text-green-500">Yes</span>
                    ) : (
                      <span className="text-yellow-500">No</span>
                    )}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Auth Provider</dt>
                  <dd className="text-gray-300 capitalize">{provider}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Last Sign In</dt>
                  <dd className="text-gray-300">
                    {user?.last_sign_in_at
                      ? new Date(user.last_sign_in_at).toLocaleDateString()
                      : "N/A"}
                  </dd>
                </div>
              </dl>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
