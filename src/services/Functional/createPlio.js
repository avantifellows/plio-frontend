import PlioAPIService from "@/services/API/Plio.js";

export async function createNewPlioWithContext(vm) {
  vm.$Progress.start();
  vm.$mixpanel.track("Click Create");
  vm.$mixpanel.people.set_once({
    "First Plio Created": new Date().toISOString(),
  });
  vm.$mixpanel.people.set({
    "Last Plio Created": new Date().toISOString(),
  });
  vm.$mixpanel.people.increment("Total Plios Created");

  let isUserInWorkspace = vm.user.organizations.some((organization) => {
    return (
      organization.shortcode == vm.activeWorkspace || vm.activeWorkspace == ""
    );
  });

  if (!isUserInWorkspace) vm.unsetActiveWorkspace();

  let createPlioResponse = await PlioAPIService.createPlio();
  vm.$Progress.finish();

  if (createPlioResponse.status == 201) {
    let plioUuid = createPlioResponse.data.uuid;
    let newPlioSettings = vm.isPersonalWorkspace
      ? vm.userSettings.get("player")
      : vm.activeWorkspaceSettings.get("player");
    let updatePlioSettingsResponse = await PlioAPIService.updatePlioSettings(
      plioUuid,
      new Map(
        Object.entries({
          player: newPlioSettings,
        })
      )
    );

    if (updatePlioSettingsResponse.status == 200) {
      vm.$router.push({
        name: "Editor",
        params: { plioId: plioUuid, workspace: vm.activeWorkspace },
      });
    }
  } else {
    vm.toast.error(vm.$t("toast.error.create_plio"));
  }
}