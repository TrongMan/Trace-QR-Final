import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BatchCreateEditComponent } from './batch-create-edit.component';

describe('BatchCreateEditComponent', () => {
  let component: BatchCreateEditComponent;
  let fixture: ComponentFixture<BatchCreateEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BatchCreateEditComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BatchCreateEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
