export type AccountType = 'basic' | 'premium';

export interface RegisterViewProps {
  accountType: AccountType | null;
  showPassword: boolean;
  error: string;
  onSelectAccountType: (type: AccountType) => void;
  onBackToSelection: () => void;
  onTogglePasswordVisibility: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
}
