<script setup lang="ts">
import { ref } from 'vue'
import { Button, Checkbox, MultipleSelect, NumberInput, Select, Slider, TextInput } from './index'

const duration = ref(5)
const token = ref('')
const tags = ref<string[]>(['Nature'])
const searchTerm = ref('')
const sortOrder = ref('top')
const enabled = ref(true)
const mediaTypes = ref<string[]>(['images', 'videos'])
const frequency = ref(30)

const sortOptions = [
  { name: 'Top', value: 'top' },
  { name: 'Hot', value: 'hot' },
  { name: 'New', value: 'new' },
]
</script>

<template>
  <div class="min-h-screen bg-slate-100 p-6 text-slate-900 antialiased">
    <form
      @submit.prevent
      class="mx-auto max-w-xl space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h1 class="text-lg font-semibold">Formify Vue</h1>

      <NumberInput input-id="duration" v-model="duration" :min="1" :max="60" :step="1" suffix="min">
        Duration
      </NumberInput>

      <TextInput
        input-id="token"
        v-model="token"
        type="password"
        placeholder="Enter access token..."
      >
        Access Token
      </TextInput>

      <MultipleSelect
        input-id="tags"
        v-model="tags"
        v-model:search-term="searchTerm"
        :autocomplete-options="['Nature', 'Minimal', 'Space', 'Tech']"
        placeholder="Add or filter tags..."
      >
        Tags
      </MultipleSelect>

      <Select input-id="sort" v-model="sortOrder" :options="sortOptions"> Sort Order </Select>

      <div class="flex flex-wrap items-center gap-3">
        <Checkbox input-id="enabled" name="enabled" value="yes" v-model="enabled" size="md">
          Enabled
        </Checkbox>
        <Checkbox
          input-id="images"
          name="media"
          value="images"
          v-model="mediaTypes"
          size="sm"
          variant="pill"
        >
          Images
        </Checkbox>
        <Checkbox
          input-id="videos"
          name="media"
          value="videos"
          v-model="mediaTypes"
          size="sm"
          variant="pill"
        >
          Videos
        </Checkbox>
      </div>

      <Slider
        input-id="frequency"
        v-model="frequency"
        :min="0"
        :max="120"
        :step="5"
        unit="s"
        :markers="[0, 30, 60, 90, 120]"
      >
        Frequency
      </Slider>

      <div class="flex justify-end gap-2 pt-2">
        <Button variant="outline">Cancel</Button>
        <Button type="submit" variant="primary">Submit</Button>
      </div>
    </form>
  </div>
</template>
