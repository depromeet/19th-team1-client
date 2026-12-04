import { useQuery } from '@tanstack/react-query';

import { MY_INFO_API_PATH, myInfoSchema } from '@/features/auth/api/my-info';
import { api } from '@/lib/api/client';

export const authKeys = {
  myInfo: () => ['auth', 'my-info'] as const,
};

/** A-5 내 정보 — 닉네임과 외부 AI 전송 동의 상태. 동의를 바꾸면 이 키를 무효화한다 */
export function useMyInfo() {
  return useQuery({
    queryKey: authKeys.myInfo(),
    queryFn: ({ signal }) =>
      api.get(MY_INFO_API_PATH, myInfoSchema, { signal }),
  });
}
