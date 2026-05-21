import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { api } from "@/lib/api";

const schema = z.object({
  first_name: z.string().min(2),
  last_name: z.string().min(2),
  middle_name: z.string().optional(),
  date_of_birth: z.string(),
  gender: z.string(),
  phone_number: z.string().min(7),
  email: z.string().email().or(z.literal("")),
  address: z.string().min(4),
  city: z.string().min(2),
  blood_group: z.string().optional(),
  national_id: z.string().optional(),
  marital_status: z.string().optional(),
  occupation: z.string().optional(),
  next_of_kin_name: z.string().min(2),
  next_of_kin_relationship: z.string().min(2),
  next_of_kin_phone: z.string().min(7),
  next_of_kin_address: z.string().optional(),
  emergency_contact_name: z.string().optional(),
  emergency_contact_phone: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const defaultValues: FormValues = {
  first_name: "",
  last_name: "",
  middle_name: "",
  date_of_birth: "",
  gender: "male",
  phone_number: "",
  email: "",
  address: "",
  city: "",
  blood_group: "",
  national_id: "",
  marital_status: "",
  occupation: "",
  next_of_kin_name: "",
  next_of_kin_relationship: "",
  next_of_kin_phone: "",
  next_of_kin_address: "",
  emergency_contact_name: "",
  emergency_contact_phone: "",
};

export function PatientForm() {
  const queryClient = useQueryClient();
  const form = useForm<FormValues>({
    defaultValues,
    resolver: zodResolver(schema),
  });

  const createPatient = useMutation({
    mutationFn: async (values: FormValues) => api.post("/patients/", values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      form.reset(defaultValues);
    },
  });

  const { register, handleSubmit, formState: { errors } } = form;

  return (
    <form className="panel grid gap-4 p-6 lg:grid-cols-2" onSubmit={handleSubmit((values) => createPatient.mutate(values))}>
      {[
        ["first_name", "First Name"],
        ["last_name", "Last Name"],
        ["middle_name", "Middle Name"],
        ["date_of_birth", "Date of Birth"],
        ["phone_number", "Phone Number"],
        ["email", "Email"],
        ["address", "Address"],
        ["city", "City"],
        ["blood_group", "Blood Group"],
        ["national_id", "National ID"],
        ["marital_status", "Marital Status"],
        ["occupation", "Occupation"],
        ["next_of_kin_name", "Next of Kin Name"],
        ["next_of_kin_relationship", "Relationship"],
        ["next_of_kin_phone", "Next of Kin Phone"],
        ["next_of_kin_address", "Next of Kin Address"],
        ["emergency_contact_name", "Emergency Contact Name"],
        ["emergency_contact_phone", "Emergency Contact Phone"],
      ].map(([name, label]) => (
        <div key={name}>
          <label className="label">{label}</label>
          <input className="field" type={name === "date_of_birth" ? "date" : name === "email" ? "email" : "text"} {...register(name as keyof FormValues)} />
          <p className="mt-1 text-xs text-rose-600">{errors[name as keyof FormValues]?.message}</p>
        </div>
      ))}
      <div>
        <label className="label">Gender</label>
        <select className="field" {...register("gender")}>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
      </div>
      <div className="lg:col-span-2 flex justify-end">
        <button className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white" type="submit">
          Register Patient
        </button>
      </div>
    </form>
  );
}
