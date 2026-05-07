export class DentistPublicDto {
  id: string;
  name: string;
  clinic: { clinic: string | null; id: string | null };
}
