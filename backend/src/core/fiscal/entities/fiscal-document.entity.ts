import type { MoneyValueObject } from '../value-objects/money.value-object';
import { NcfValueObject } from '../value-objects/ncf.value-object';
import type { NcfDocumentType } from '../value-objects/ncf.value-object';
import { RncValueObject } from '../value-objects/rnc.value-object';

export type FiscalDocumentParty = {
  rnc?: string;
};

export type FiscalDocumentProps = {
  ncf: string;
  documentType: NcfDocumentType;
  issueDate: Date;
  issuer: FiscalDocumentParty;
  receiver?: FiscalDocumentParty;
  subtotal: MoneyValueObject;
  itbis: MoneyValueObject;
  total: MoneyValueObject;
};

export class FiscalDocumentEntity {
  private constructor(private readonly props: FiscalDocumentProps) {}

  static create(props: FiscalDocumentProps): FiscalDocumentEntity {
    const ncf = NcfValueObject.create(props.ncf);

    if (ncf.documentType !== props.documentType) {
      throw new Error('Fiscal document type does not match NCF document type');
    }

    if (props.issuer.rnc) {
      RncValueObject.create(props.issuer.rnc);
    }

    if (props.receiver?.rnc) {
      RncValueObject.create(props.receiver.rnc);
    }

    const expectedTotal = props.subtotal.add(props.itbis);

    if (!expectedTotal.equals(props.total)) {
      throw new Error('Fiscal document total must equal subtotal plus ITBIS');
    }

    return new FiscalDocumentEntity(props);
  }

  get ncf(): string {
    return this.props.ncf;
  }

  get documentType(): NcfDocumentType {
    return this.props.documentType;
  }

  get total(): MoneyValueObject {
    return this.props.total;
  }
}
