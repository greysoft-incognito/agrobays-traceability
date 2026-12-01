'use client';

import type { CommodityTemplate, Profile } from '@agrobays/api-client';
import { Building2, Link2, Mail, Phone, Rocket, UserRound } from 'lucide-react';
import { Fragment, useActionState, useState } from 'react';
import { createWorkspace, type NewWorkspaceValues } from '@/app/(app)/admin/workspaces/actions';
import { ChoiceCards } from '@/components/forms/ChoiceCards';
import { FormAlert, SelectField, TextField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import { SwitchField } from '@/components/forms/SwitchField';
import type { FormState } from '@/lib/forms';
import { commodityChoices, profileChoices } from './workspaceLooks';

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function Section({
  title,
  detail,
  children,
}: {
  title: string;
  detail: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="m-0 text-lg font-extrabold">{title}</h2>
        <p className="m-0 text-[13px] text-muted">{detail}</p>
      </div>
      {children}
    </section>
  );
}

export function NewWorkspaceForm({
  templates,
  profiles,
}: {
  templates: CommodityTemplate[];
  profiles: Profile[];
}) {
  const [state, action] = useActionState<FormState<NewWorkspaceValues>, FormData>(createWorkspace, {
    status: 'idle',
    message: null,
    errors: {},
    values: {
      name: '',
      slug: '',
      commodity: templates[0]?.key ?? '',
      profiles: profiles[0] ? [profiles[0].slug] : [],
      active_profile: '',
      public_lookup: true,
      firstname: '',
      lastname: '',
      email: '',
      phone: '',
    },
  });
  const { values, errors } = state;
  const [slug, setSlug] = useState(values.slug);
  const [slugEdited, setSlugEdited] = useState(Boolean(values.slug));

  return (
    <form action={action} noValidate className="flex flex-col gap-10">
      {state.message ? <FormAlert>{state.message}</FormAlert> : null}

      {/* Remounts with the submitted values, since React resets uncontrolled fields after an action. */}
      <Fragment key={JSON.stringify(values)}>
        <Section
          title="Workspace"
          detail="How the client appears to the platform team and in links."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              name="name"
              label="Name"
              autoComplete="off"
              placeholder="Kano Grain Aggregators"
              defaultValue={values.name}
              error={errors.name}
              icon={<Building2 aria-hidden="true" size={18} />}
              onChange={(event) => {
                if (!slugEdited) {
                  setSlug(slugify(event.target.value));
                }
              }}
            />
            <TextField
              name="slug"
              label="Short name"
              autoComplete="off"
              placeholder="kano-grain"
              help="Lowercase, used in links. It cannot change later."
              value={slug}
              error={errors.slug}
              icon={<Link2 aria-hidden="true" size={18} />}
              onChange={(event) => {
                setSlugEdited(true);
                setSlug(event.target.value);
              }}
            />
          </div>
        </Section>

        <Section
          title="What they trace"
          detail="Installs the commodity and its field form entries. Their admin can edit both afterwards."
        >
          <ChoiceCards
            name="commodity"
            legend="Starter commodity"
            choices={commodityChoices(templates)}
            defaultValue={values.commodity}
            error={errors.commodity}
          />
        </Section>

        <Section title="Destination profiles" detail="The markets their lots are checked against.">
          <ChoiceCards
            name="profiles"
            legend="Enabled profiles"
            multiple
            columns="sm:grid-cols-3"
            choices={profileChoices(profiles)}
            defaultValue={values.profiles}
            error={errors.profiles}
          />
          <SelectField
            name="active_profile"
            label="Checked against by default"
            help="Must be one of the enabled profiles. Left empty, the first enabled one is used."
            placeholder="First enabled profile"
            options={profiles.map((profile) => ({ value: profile.slug, label: profile.name }))}
            defaultValue={values.active_profile}
            error={errors.active_profile}
            frameClassName="max-w-md"
          />
          <SwitchField
            name="public_lookup"
            label="Public crate lookup"
            help="Let shoppers trace this client’s crates from the storefront without signing in."
            defaultChecked={values.public_lookup}
          />
        </Section>

        <Section
          title="First admin"
          detail="They can invite the rest of the team. Someone who already has an account keeps it."
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              name="firstname"
              label="First name"
              autoComplete="off"
              defaultValue={values.firstname}
              error={errors.firstname}
              icon={<UserRound aria-hidden="true" size={18} />}
            />
            <TextField
              name="lastname"
              label="Last name"
              optional
              autoComplete="off"
              defaultValue={values.lastname}
              error={errors.lastname}
            />
            <TextField
              name="email"
              type="email"
              label="Email"
              autoComplete="off"
              placeholder="name@company.com"
              defaultValue={values.email}
              error={errors.email}
              icon={<Mail aria-hidden="true" size={18} />}
            />
            <TextField
              name="phone"
              type="tel"
              label="Phone"
              autoComplete="off"
              placeholder="+234 803 000 0000"
              help="Email or phone, at least one."
              defaultValue={values.phone}
              error={errors.phone}
              icon={<Phone aria-hidden="true" size={18} />}
            />
          </div>
        </Section>
      </Fragment>

      <div className="flex justify-end">
        <SubmitButton
          pendingLabel="Setting up"
          icon={<Rocket aria-hidden="true" size={18} className="text-lime" />}
        >
          Create workspace
        </SubmitButton>
      </div>
    </form>
  );
}
