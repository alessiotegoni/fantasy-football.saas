"use client";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { DatetimePicker } from "@/components/ui/datetimepicker";
import SplitMatchdayType from "./SplitMatchdayType";
import SplitStatus from "./SplitStatus";
import { FieldValues, Path, useFormContext } from "react-hook-form";
import {
  CreateSplitMatchdaysSchema,
  UpdateSplitMatchdaySchema,
} from "../schema/splitMatchday";
import { MatchdayType, SplitStatusType } from "@/drizzle/schema";

type SplitMatchdaySchema = Omit<UpdateSplitMatchdaySchema, "id">;
type NamePrefix = `matchdays.${number}`;

type Props = {
  namePrefix?: NamePrefix;
};

export default function SplitMatchdayFormFields({ namePrefix }: Props) {
  const form = useFormContext<
    UpdateSplitMatchdaySchema | CreateSplitMatchdaysSchema
  >();

  function getFieldName(
    namePrefix: NamePrefix | undefined,
    fieldName: Path<SplitMatchdaySchema>
  ): Path<SplitMatchdaySchema | CreateSplitMatchdaysSchema> {
    if (!namePrefix) return fieldName;
    return `${namePrefix}.${fieldName}`;
  }

  return (
    <div className="space-y-8">
      <FormField
        control={form.control}
        name={getFieldName(namePrefix, "status")}
        render={({ field }) => (
          <FormItem className="flex justify-between">
            <FormLabel>Stato</FormLabel>
            <FormControl>
              <SplitStatus
                status={field.value as SplitStatusType}
                onStatusChange={field.onChange}
                canUpdate
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={getFieldName(namePrefix, "type")}
        render={({ field }) => (
          <FormItem className="flex justify-between">
            <FormLabel>Tipo</FormLabel>
            <FormControl>
              <SplitMatchdayType
                type={field.value as MatchdayType}
                onTypeChange={field.onChange}
                canUpdate
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={getFieldName(namePrefix, "number")}
        render={({ field: { value, onChange, ...restFields } }) => (
          <FormItem>
            <FormLabel>Numero giornata</FormLabel>
            <FormControl>
              <Input
                type="number"
                placeholder="Numero della giornata"
                value={typeof value === "number" ? value : undefined}
                onChange={(e) => onChange(parseInt(e.target.value))}
                {...restFields}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <div className="grid sm:grid-cols-2 gap-8 sm:gap-4">
        <FormField
          control={form.control}
          name={getFieldName(namePrefix, "startAt")}
          render={({ field: { value, onChange } }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Data di inizio</FormLabel>
              <DatetimePicker
                date={value instanceof Date ? value : new Date()}
                onDateChange={onChange}
                showTime
              />
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={getFieldName(namePrefix, "endAt")}
          render={({ field: { value, onChange } }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Data di fine</FormLabel>
              <DatetimePicker
                date={value instanceof Date ? value : new Date()}
                onDateChange={onChange}
                showTime
              />
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}
