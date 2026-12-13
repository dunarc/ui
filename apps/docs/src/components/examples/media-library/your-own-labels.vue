<script setup lang="ts">
import { XMediaLibrary } from '@/components/x/media-library';
import { useBrowserLibrary } from './library';

const { library } = useBrowserLibrary();

const french = {
    title: 'Médiathèque',
    files: (count: number) => `${count} fichiers`,
    search: 'Rechercher par nom ou légende',
    filters: 'Filtres',
    grid: 'Grille',
    list: 'Liste',
    select: 'Sélectionner',
    add: 'Ajouter un fichier',
    loadMore: 'Afficher plus',
    showing: (shown: number, total: number) => `${shown} sur ${total}`,
};
</script>

<template>
    <XMediaLibrary :library="library" :labels="french" :remember="false" class="w-full" />
</template>
