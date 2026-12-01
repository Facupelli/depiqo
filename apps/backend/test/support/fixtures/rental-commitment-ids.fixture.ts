import type { AssetBlockId } from 'src/modules/rental-commitment/domain/asset-block.entity';
import type { AssignedAssetId } from 'src/modules/rental-commitment/domain/assigned-asset.entity';
import type {
  AssetId,
  EquipmentTypeId,
  RentalId,
} from 'src/modules/rental-commitment/domain/types/rental-commitment-ids';

type FixtureId = AssetBlockId | AssignedAssetId | AssetId | EquipmentTypeId | RentalId;

function fixtureId<Id extends FixtureId>(value: string): Id {
  if (!value) throw new Error('Fixture ID cannot be empty');

  // SAFETY: The named builders select the opaque brand; these fixture IDs only require a non-empty string.
  return value as Id;
}

export const rentalCommitmentFixtureIds = {
  assetBlock: fixtureId<AssetBlockId>,
  assignedAsset: fixtureId<AssignedAssetId>,
  asset: fixtureId<AssetId>,
  equipmentType: fixtureId<EquipmentTypeId>,
  rental: fixtureId<RentalId>,
};
