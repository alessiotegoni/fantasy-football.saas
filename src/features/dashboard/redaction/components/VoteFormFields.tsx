import { FieldValues, Path, useFormContext } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import NumberInput from "@/components/ui/number-input";
import PlayersSelect from "../../admin/players/components/PlayersSelect";
import { Player } from "../../admin/players/queries/player";
import { cn } from "@/lib/utils";
import { MatchdayVote } from "../queries/vote";
import { AssignVoteSchema, CreateVotesSchema } from "../votes/schema/vote";

type NamePrefix = `votes.${number}`;

type Props = {
  namePrefix?: NamePrefix;
  vote?: MatchdayVote;
  players?: Player[];
};

export default function VoteFormFields({ namePrefix, vote, players }: Props) {
  const form = useFormContext<AssignVoteSchema | CreateVotesSchema>();

  function getFieldName(
    namePrefix: NamePrefix | undefined,
    fieldName: Path<AssignVoteSchema>
  ): Path<AssignVoteSchema | CreateVotesSchema> {
    if (!namePrefix) return fieldName;
    return `${namePrefix}.${fieldName}`;
  }

  return (
    <div
      className={cn(
        "grid gap-4 w-full",
        vote ? "sm:grid-cols-[minmax(215px,auto)_1fr]" : "sm:grid-cols-2"
      )}
    >
      <PlayersSelect
        players={players ? players : vote?.player ? [vote.player] : []}
        fieldName={getFieldName(namePrefix, "playerId")}
        disabled={!!vote?.player}
      />
      <FormField
        control={form.control}
        name={getFieldName(namePrefix, "vote")}
        render={({ field: { value, ...restFields } }) => (
          <FormItem>
            <FormLabel>Voto</FormLabel>
            <FormControl>
              <NumberInput
                {...restFields}
                value={typeof value === "number" ? value : undefined}
                step={0.5}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
